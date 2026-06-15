import { useState, useRef, useCallback, type DragEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload, FileSpreadsheet, CheckCircle2, XCircle,
  AlertTriangle, Loader2, X, RotateCcw, Database, Trash2, Info,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ParsedRow {
  year: number;
  university_name: string;
  subject_requirement: string;
  min_score: number;
  rank: number | null;
  province: string;
}

interface ParseError { row: number; message: string; }

interface ImportResult {
  totalInFile: number;
  imported: number;
  failed: number;
  deleted: number;
  dbCountBefore: number;
  dbCountAfter: number;
  errors: ParseError[];
}

// ─── Column aliases ───────────────────────────────────────────────────────────

const COL_YEAR  = ['year', '年份', '年'];
const COL_UNI   = ['university_name', '院校名称', '学校名称', '院校', '学校'];
const COL_SUBJ  = ['subject_requirement', '选科要求', '科目要求', '专业名称', '专业', '选科', '科目'];
const COL_SCORE = ['minimum_score', 'min_score', '最低分', '最低成绩', '录取最低分', '分数线'];
const COL_RANK  = ['minimum_rank', 'min_rank', 'rank', '最低位次', '位次', '最低名次'];
const COL_PROV  = ['province', '省份', '地区', '省'];

function norm(s: string): string {
  return s.toLowerCase().replace(/[\s\u3000\uff00-\uffef]+/g, '').trim();
}

function matchCol(header: string, aliases: string[]): boolean {
  const parts = header.split(/[/／\\|｜,，\-–—]+/).map(norm).filter(Boolean);
  if (!parts.includes(norm(header))) parts.push(norm(header));
  const normalizedAliases = aliases.map(norm);
  return parts.some(p => normalizedAliases.includes(p));
}

function detectHeaders(headers: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headers.forEach((h, i) => {
    if (matchCol(h, COL_YEAR))  map.year                = i;
    if (matchCol(h, COL_UNI))   map.university_name     = i;
    if (matchCol(h, COL_SUBJ))  map.subject_requirement = i;
    if (matchCol(h, COL_SCORE)) map.min_score           = i;
    if (matchCol(h, COL_RANK))  map.rank                = i;
    if (matchCol(h, COL_PROV))  map.province            = i;
  });
  return map;
}

// ─── Excel parsing ────────────────────────────────────────────────────────────

function parseFile(file: File): Promise<{ headers: string[]; data: unknown[][] }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const arr = new Uint8Array(e.target!.result as ArrayBuffer);
        const wb  = XLSX.read(arr, { type: 'array' });
        const ws  = wb.Sheets[wb.SheetNames[0]];
        const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1, defval: '' });
        if (raw.length < 2) { reject(new Error('文件为空或只有标题行')); return; }
        const headers = (raw[0] as unknown[]).map(c => String(c).trim());
        const data    = raw.slice(1).filter(row =>
          (row as unknown[]).some(cell => String(cell).trim() !== '')
        ) as unknown[][];
        resolve({ headers, data });
      } catch {
        reject(new Error('文件解析失败，请确认是有效的 xlsx / xls 文件'));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
}

function buildRows(
  data: unknown[][],
  colMap: Record<string, number>,
  provinceOverride: string,
): { valid: ParsedRow[]; errors: ParseError[] } {
  const valid: ParsedRow[] = [];
  const errors: ParseError[] = [];

  for (const key of ['year', 'university_name', 'subject_requirement', 'min_score']) {
    if (colMap[key] === undefined) {
      errors.push({ row: 0, message: `找不到必需列: ${key}` });
    }
  }
  if (errors.length) return { valid, errors };

  data.forEach((row, i) => {
    const rowNum = i + 2;
    const get = (col: string) => colMap[col] !== undefined ? row[colMap[col]] : undefined;

    const yearRaw  = get('year');
    const uniRaw   = String(get('university_name') ?? '').trim();
    const subjRaw  = String(get('subject_requirement') ?? '').trim();
    const scoreRaw = get('min_score');
    const rankRaw  = get('rank');

    // Province: use override if provided, else read from file, else default '全国'
    const fileProv = String(get('province') ?? '').trim();
    const province = provinceOverride.trim() || fileProv || '全国';

    const year  = Number(yearRaw);
    const score = Number(scoreRaw);
    const rankNum = rankRaw !== undefined && String(rankRaw).trim() !== '' ? Number(rankRaw) : null;

    if (!uniRaw)  { errors.push({ row: rowNum, message: `第${rowNum}行：院校名称为空` }); return; }
    if (!subjRaw) { errors.push({ row: rowNum, message: `第${rowNum}行：选科要求为空` }); return; }
    if (!Number.isFinite(year) || year < 1990 || year > 2100)
      { errors.push({ row: rowNum, message: `第${rowNum}行：年份无效 (${yearRaw})` }); return; }
    if (!Number.isFinite(score) || score < 0 || score > 900)
      { errors.push({ row: rowNum, message: `第${rowNum}行：最低分无效 (${scoreRaw})` }); return; }

    valid.push({
      year,
      university_name:     uniRaw,
      subject_requirement: subjRaw,
      min_score:           score,
      rank:                rankNum !== null && Number.isFinite(rankNum) ? rankNum : null,
      province,
    });
  });

  return { valid, errors };
}

// ─── DB helpers ───────────────────────────────────────────────────────────────

const BATCH_SIZE = 500;

async function deleteByProvince(province: string): Promise<{ deleted: number; error: string | null }> {
  // Count first
  const { count } = await supabase
    .from('admission_records')
    .select('*', { count: 'exact', head: true })
    .eq('province', province);

  const { error } = await supabase
    .from('admission_records')
    .delete()
    .eq('province', province);

  if (error) return { deleted: 0, error: error.message };
  return { deleted: count ?? 0, error: null };
}

async function insertBatches(
  rows: ParsedRow[],
  onProgress: (pct: number, imported: number, failed: number) => void,
): Promise<{ imported: number; failed: number; batchErrors: string[] }> {
  let imported = 0;
  let failed   = 0;
  const batchErrors: string[] = [];
  const total = rows.length;

  for (let i = 0; i < total; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await supabase.from('admission_records').insert(batch);
    if (error) {
      failed += batch.length;
      batchErrors.push(`批次 ${Math.floor(i / BATCH_SIZE) + 1}：${error.message}`);
    } else {
      imported += batch.length;
    }
    const done = i + batch.length;
    onProgress(Math.min(99, Math.round((done / total) * 100)), imported, failed);
  }

  onProgress(100, imported, failed);
  return { imported, failed, batchErrors };
}

async function getDbCount(): Promise<number> {
  const { count } = await supabase
    .from('admission_records')
    .select('*', { count: 'exact', head: true })
    .not('university_name', 'is', null);
  return count ?? 0;
}

async function getProvinceCount(province: string): Promise<number> {
  const { count } = await supabase
    .from('admission_records')
    .select('*', { count: 'exact', head: true })
    .eq('province', province);
  return count ?? 0;
}

// ─── Component ────────────────────────────────────────────────────────────────

const PROVINCES = [
  '北京', '天津', '上海', '重庆', '河北', '山西', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南',
  '广东', '广西', '海南', '四川', '贵州', '云南', '西藏', '陕西', '甘肃',
  '青海', '宁夏', '新疆', '内蒙古',
];

export default function SectionImport() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging]             = useState(false);
  const [file, setFile]                     = useState<File | null>(null);
  const [preview, setPreview]               = useState<{ total: number; headers: string[]; sample: unknown[][] } | null>(null);
  const [colMap, setColMap]                 = useState<Record<string, number>>({});
  const [parseErrors, setParseErrors]       = useState<ParseError[]>([]);
  const [provinceOverride, setProvinceOverride] = useState('');
  const [deleteFirst, setDeleteFirst]       = useState(false);
  const [importing, setImporting]           = useState(false);
  const [progress, setProgress]             = useState(0);
  const [liveImported, setLiveImported]     = useState(0);
  const [liveFailed, setLiveFailed]         = useState(0);
  const [result, setResult]                 = useState<ImportResult | null>(null);
  const [globalError, setGlobalError]       = useState<string | null>(null);

  const reset = () => {
    setFile(null); setPreview(null); setColMap({});
    setParseErrors([]); setImporting(false); setProgress(0);
    setLiveImported(0); setLiveFailed(0);
    setResult(null); setGlobalError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFile = useCallback(async (f: File) => {
    setGlobalError(null); setResult(null); setParseErrors([]);
    setFile(f); setPreview(null);
    try {
      const { headers, data } = await parseFile(f);
      const cm = detectHeaders(headers);
      setColMap(cm);
      const missing = ['year', 'university_name', 'subject_requirement', 'min_score']
        .filter(k => cm[k] === undefined);
      if (missing.length) {
        setGlobalError(`未找到必需列：${missing.join(', ')}。请确认表头（支持中英文）。`);
      }
      setPreview({ total: data.length, headers, sample: data.slice(0, 5) });
    } catch (err) {
      setGlobalError((err as Error).message); setFile(null);
    }
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (f) handleFile(f);
  };
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files?.[0]; if (f) handleFile(f);
  };

  const handleImport = async () => {
    if (!file || !preview) return;
    setImporting(true); setProgress(0); setResult(null);
    setLiveImported(0); setLiveFailed(0);

    try {
      const dbCountBefore = await getDbCount();

      // ── Optional pre-delete ───────────────────────────────────────────────
      let deleted = 0;
      if (deleteFirst && provinceOverride.trim()) {
        const { deleted: d, error } = await deleteByProvince(provinceOverride.trim());
        if (error) { setGlobalError(`删除失败：${error}`); setImporting(false); return; }
        deleted = d;
      }

      // ── Parse & validate ──────────────────────────────────────────────────
      const { headers, data } = await parseFile(file);
      const cm = detectHeaders(headers);
      const { valid, errors } = buildRows(data, cm, provinceOverride);

      if (errors.some(e => e.row === 0)) {
        setGlobalError(errors.map(e => e.message).join('; '));
        setImporting(false); return;
      }

      // ── Batch insert ──────────────────────────────────────────────────────
      const { imported, failed, batchErrors } = await insertBatches(
        valid,
        (pct, imp, fail) => { setProgress(pct); setLiveImported(imp); setLiveFailed(fail); },
      );

      const dbCountAfter = await getDbCount();

      setResult({
        totalInFile: preview.total,
        imported,
        failed: failed + errors.length,
        deleted,
        dbCountBefore,
        dbCountAfter,
        errors: [...errors, ...batchErrors.map(m => ({ row: -1, message: m }))].slice(0, 50),
      });
    } catch (err) {
      setGlobalError((err as Error).message);
    } finally {
      setImporting(false);
    }
  };

  const hasRequiredCols = ['year', 'university_name', 'subject_requirement', 'min_score']
    .every(k => colMap[k] !== undefined);

  const effectiveProvince = provinceOverride.trim() || '(读取文件中的省份列)';

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">数据导入</h1>
          <p className="text-sm text-slate-500 mt-0.5">上传 Excel 文件批量导入录取数据，支持 10,000+ 行</p>
        </div>
        {(file || result) && (
          <button onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-200 transition-colors">
            <RotateCcw className="w-4 h-4" />重新上传
          </button>
        )}
      </div>

      {/* ── Import settings ──────────────────────────────────────────────────── */}
      <div className="mb-5 bg-white border border-slate-100 rounded-2xl p-5 space-y-4">
        <p className="text-sm font-semibold text-slate-700">导入设置</p>

        {/* Province override */}
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1.5">
            省份强制覆盖
            <span className="ml-1.5 font-normal text-slate-400">
              （填写后，所有导入行将强制使用此省份，忽略文件中的省份列）
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <select
              value={provinceOverride}
              onChange={e => setProvinceOverride(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400/50 focus:border-blue-200"
            >
              <option value="">— 不覆盖（读取文件省份列）—</option>
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            {provinceOverride && (
              <div className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 border border-blue-100 rounded-xl text-xs font-medium text-blue-700">
                <Info className="w-3.5 h-3.5" />
                所有行将使用省份：<span className="font-bold">{provinceOverride}</span>
              </div>
            )}
          </div>
        </div>

        {/* Delete-first toggle — only shown when a province override is set */}
        {provinceOverride && (
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <div className="mt-0.5">
              <input
                type="checkbox"
                checked={deleteFirst}
                onChange={e => setDeleteFirst(e.target.checked)}
                className="w-4 h-4 rounded accent-red-500"
              />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                导入前删除 <span className="text-red-600 font-bold">{provinceOverride}</span> 的已有数据
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                用于重新导入某省份时清理旧数据，不影响其他省份记录
              </p>
            </div>
          </label>
        )}
      </div>

      {/* ── Column format hint ────────────────────────────────────────────────── */}
      <div className="mb-5 p-4 bg-blue-50 border border-blue-100 rounded-xl">
        <p className="text-sm font-semibold text-blue-800 mb-2">Excel 列说明（支持中文 / 英文 / 复合表头）</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs text-blue-700">
          {[
            { col: 'year / 年份',                   req: '必填', eg: '2025' },
            { col: 'university_name / 院校名称',    req: '必填', eg: '北京大学' },
            { col: 'subject_requirement / 选科要求', req: '必填', eg: '物理,化学' },
            { col: 'minimum_score / 最低分',         req: '必填', eg: '690' },
            { col: 'minimum_rank / 最低位次',        req: '选填', eg: '1200' },
            { col: 'province / 省份',                req: '选填', eg: `${effectiveProvince}` },
          ].map(f => (
            <div key={f.col} className="flex flex-col bg-blue-100/60 rounded-lg px-3 py-2">
              <span className="font-medium">{f.col}</span>
              <span className="text-blue-500 text-[11px]">{f.req} · 示例: {f.eg}</span>
            </div>
          ))}
        </div>
      </div>

      {globalError && (
        <div className="mb-4 flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="flex-1">{globalError}</span>
          <button onClick={() => setGlobalError(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* ── Drop zone ────────────────────────────────────────────────────────── */}
      {!file && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
            ${dragging ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/30'}`}
        >
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={onInputChange} className="hidden" />
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
              <Upload className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-700">
                {dragging ? '松开以上传文件' : '点击或拖拽文件到此处'}
              </p>
              <p className="text-sm text-slate-400 mt-1">支持 .xlsx / .xls 格式，可处理 10,000 行以上</p>
            </div>
          </div>
        </div>
      )}

      {/* ── File selected: preview ───────────────────────────────────────────── */}
      {file && preview && !result && (
        <div className="space-y-5">
          {/* File info */}
          <div className="flex items-center gap-4 p-4 bg-white border border-slate-100 rounded-2xl">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 truncate">{file.name}</p>
              <p className="text-sm text-slate-400 mt-0.5">
                {(file.size / 1024).toFixed(0)} KB ·{' '}
                共 <span className="font-medium text-slate-700">{preview.total.toLocaleString()}</span> 条数据行
                {provinceOverride && (
                  <> · 省份将覆盖为 <span className="font-semibold text-blue-600">{provinceOverride}</span></>
                )}
                {deleteFirst && provinceOverride && (
                  <> · <span className="text-red-500 font-medium">导入前删除 {provinceOverride} 旧数据</span></>
                )}
              </p>
            </div>
            {hasRequiredCols && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 rounded-xl shrink-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-700">列匹配成功</span>
              </div>
            )}
          </div>

          {/* Column mapping */}
          <div className="p-4 bg-white border border-slate-100 rounded-2xl">
            <p className="text-sm font-semibold text-slate-700 mb-3">列映射</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {[
                { key: 'year',                label: '年份',     req: true  },
                { key: 'university_name',     label: '院校名称', req: true  },
                { key: 'subject_requirement', label: '选科要求', req: true  },
                { key: 'min_score',           label: '最低分',   req: true  },
                { key: 'rank',                label: '最低位次', req: false },
                { key: 'province',            label: '省份',     req: false },
              ].map(({ key, label, req }) => {
                const found = colMap[key] !== undefined;
                const overridden = key === 'province' && !!provinceOverride;
                return (
                  <div key={key} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                    overridden ? 'bg-blue-50' : found ? 'bg-emerald-50' : req ? 'bg-red-50' : 'bg-slate-50'
                  }`}>
                    {overridden
                      ? <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      : found
                      ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      : req ? <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                             : <AlertTriangle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                    }
                    <span className={`font-medium ${
                      overridden ? 'text-blue-700'
                      : found ? 'text-emerald-700'
                      : req ? 'text-red-600' : 'text-slate-400'
                    }`}>
                      {label}
                      {overridden && <span className="font-normal ml-1">→ 覆盖为"{provinceOverride}"</span>}
                      {!overridden && found && <span className="font-normal ml-1">→ 第{colMap[key]! + 1}列</span>}
                      {!overridden && !found && !req && <span className="font-normal"> (缺省)</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sample rows */}
          {preview.sample.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
              <p className="text-sm font-semibold text-slate-700 px-4 py-3 border-b border-slate-50">
                数据预览（前5行）
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      {preview.headers.map((h, i) => (
                        <th key={i} className="px-4 py-2.5 text-left font-semibold text-slate-500 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {preview.sample.map((row, i) => (
                      <tr key={i} className="hover:bg-slate-50/50">
                        {preview.headers.map((_, j) => (
                          <td key={j} className="px-4 py-2.5 text-slate-600 whitespace-nowrap max-w-[200px] truncate">
                            {String((row as unknown[])[j] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Import button / progress */}
          {!importing ? (
            <button onClick={handleImport} disabled={!hasRequiredCols}
              className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-500 shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2">
              <Upload className="w-4 h-4" />
              {deleteFirst && provinceOverride
                ? `删除 ${provinceOverride} 旧数据，再导入 ${preview.total.toLocaleString()} 条`
                : `开始导入 ${preview.total.toLocaleString()} 条记录`}
            </button>
          ) : (
            <div className="p-5 bg-white border border-slate-100 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  正在导入...
                </span>
                <span className="font-semibold text-blue-600">{progress}%</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }} />
              </div>
              <div className="flex gap-4 text-xs text-slate-500">
                <span>已成功：<span className="font-semibold text-emerald-600">{liveImported.toLocaleString()}</span></span>
                <span>已失败：<span className="font-semibold text-red-500">{liveFailed.toLocaleString()}</span></span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Result ───────────────────────────────────────────────────────────── */}
      {result && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: FileSpreadsheet, label: '文件总行数', value: result.totalInFile,  color: 'bg-blue-50 text-blue-600' },
              { icon: CheckCircle2,    label: '导入成功',   value: result.imported,      color: 'bg-emerald-50 text-emerald-600' },
              { icon: XCircle,         label: '导入失败',   value: result.failed,        color: result.failed > 0 ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400' },
              { icon: Trash2,          label: '删除旧数据', value: result.deleted,       color: result.deleted > 0 ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400' },
            ].map(d => (
              <div key={d.label} className="bg-white border border-slate-100 rounded-2xl p-5 text-center">
                <div className={`w-10 h-10 rounded-xl ${d.color} flex items-center justify-center mx-auto mb-3`}>
                  <d.icon className="w-5 h-5" />
                </div>
                <p className="text-3xl font-bold text-slate-900">{d.value.toLocaleString()}</p>
                <p className="text-sm text-slate-500 mt-1">{d.label}</p>
              </div>
            ))}
          </div>

          {/* DB verification */}
          <div className="p-4 bg-white border border-slate-100 rounded-2xl space-y-2">
            <div className="flex items-center gap-3 text-sm">
              <Database className="w-5 h-5 text-blue-500 shrink-0" />
              <div>
                <p className="font-semibold text-slate-700">数据库总记录验证</p>
                <p className="text-slate-500 mt-0.5">
                  导入前：<span className="font-medium">{result.dbCountBefore.toLocaleString()}</span> 条 →
                  导入后：<span className="font-medium text-emerald-600">{result.dbCountAfter.toLocaleString()}</span> 条
                  （净变化 <span className={`font-medium ${result.dbCountAfter - result.dbCountBefore >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                    {result.dbCountAfter - result.dbCountBefore >= 0 ? '+' : ''}{(result.dbCountAfter - result.dbCountBefore).toLocaleString()}
                  </span>）
                </p>
              </div>
            </div>
            {provinceOverride && (
              <ProvinceCountRow province={provinceOverride} />
            )}
          </div>

          {result.imported > 0 && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>
                成功导入 <span className="font-bold">{result.imported.toLocaleString()}</span> 条录取数据，推荐引擎将立即使用这些数据。
              </span>
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-50 bg-red-50">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <p className="text-sm font-semibold text-red-700">错误详情（最多显示 50 条）</p>
              </div>
              <div className="divide-y divide-slate-50 max-h-60 overflow-y-auto">
                {result.errors.map((e, i) => (
                  <div key={i} className="px-4 py-2.5 text-xs text-slate-600">{e.message}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Helper sub-component: live province count after import ───────────────────

function ProvinceCountRow({ province }: { province: string }) {
  const [count, setCount] = useState<number | null>(null);

  useState(() => {
    getProvinceCount(province).then(setCount);
  });

  return (
    <div className="flex items-center gap-2 text-sm text-slate-500 ml-8">
      <span>
        省份 <span className="font-semibold text-slate-700">{province}</span> 当前记录数：
        {count === null
          ? <span className="text-slate-400">查询中...</span>
          : <span className="font-bold text-blue-600">{count.toLocaleString()}</span>
        }
      </span>
    </div>
  );
}
