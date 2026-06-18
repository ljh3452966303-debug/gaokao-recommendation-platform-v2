import { useState } from 'react';
import { supabase } from '../lib/supabase';

// ─── Constants ────────────────────────────────────────────────────────────────

const provinces = [
  '北京', '天津', '上海', '重庆', '河北', '山西', '辽宁', '吉林', '黑龙江',
  '江苏', '浙江', '安徽', '福建', '江西', '山东', '河南', '湖北', '湖南',
  '广东', '广西', '海南', '四川', '贵州', '云南', '西藏', '陕西', '甘肃',
  '青海', '宁夏', '新疆', '内蒙古',
];

const ALL_SUBJECTS = ['物理', '历史', '化学', '生物', '政治', '地理'];

const PAGE_SIZE = 1000;

// ─── Types ────────────────────────────────────────────────────────────────────

interface DbRow {
  university_name:     string | null;
  subject_requirement: string | null;
  min_score:           number;
  rank:                number | null;
  province:            string | null;
}

interface Rec {
  university_name: string;
  min_score:       number;
  abs_diff:        number;
  is_local:        boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function subjectMatches(req: string | null | undefined, selected: string[]): boolean {
  if (!selected.length) return true;
  if (!req?.trim()) return true;
  const r = req.trim();
  if (['不限', '全部', '无限制', '-', '—', '无', '/'].includes(r)) return true;
  if (r === '理科') return selected.includes('物理');
  if (r === '文科') return selected.includes('历史');
  const norm = r
    .replace(/首选/g, '')
    .replace(/[,，]\s*再选不限/g, '')
    .replace(/再选不限/g, '')
    .trim();
  if (!norm) return true;
  const required = norm.split(/[,，+&、\s]+/).map(s => s.trim()).filter(Boolean);
  if (!required.length) return true;
  return required.every(x => selected.some(s => s === x || s.includes(x) || x.includes(s)));
}

function dedupByUniversity(rows: DbRow[], userScore: number): DbRow[] {
  const map = new Map<string, DbRow>();
  for (const row of rows) {
    const key = (row.university_name ?? '').trim();
    if (!key) continue;
    const prev = map.get(key);
    if (!prev) { map.set(key, row); continue; }
    const pd = Math.abs(prev.min_score - userScore);
    const cd = Math.abs(row.min_score - userScore);
    if (cd < pd || (cd === pd && row.min_score < prev.min_score)) map.set(key, row);
  }
  return Array.from(map.values());
}

function toRec(row: DbRow, userScore: number, userProvince: string, uniProvinceMap: Map<string, string>): Rec {
  const name = (row.university_name ?? '').trim();
  const schoolProvince = uniProvinceMap.get(name) ?? '';
  return {
    university_name: name,
    min_score:       row.min_score,
    abs_diff:        Math.abs(row.min_score - userScore),
    is_local:        schoolProvince === userProvince,
  };
}

function sortByProximity(recs: Rec[]): Rec[] {
  return [...recs].sort((a, b) =>
    a.abs_diff !== b.abs_diff ? a.abs_diff - b.abs_diff : a.min_score - b.min_score
  );
}

async function fetchAllRows(
  province: string | null,
  score: number
): Promise<{ rows: DbRow[]; error: string | null }> {

  let q = supabase
    .from('admission_records')
    .select(
      'university_name, subject_requirement, min_score, rank, province'
    )
    .not('university_name', 'is', null)
    .gte('min_score', score - 100)
    .lte('min_score', score + 50)
    .order('min_score', { ascending: false })
    .limit(1500);

  if (province) {
    q = q.eq('province', province);
  }

  const { data, error } = await q;

  if (error) {
    return {
      rows: [],
      error: error.message,
    };
  }

  return {
    rows: (data ?? []) as DbRow[],
    error: null,
  };
}
let universityProvinceCache: Map<string, string> | null = null;

const recommendationCache = new Map<
  string,
  {
    reach: Rec[];
    match: Rec[];
    safety: Rec[];
  }
>();


async function fetchUniversityProvinces(): Promise<Map<string, string>> {

  if (universityProvinceCache) {
    return universityProvinceCache;
  }

  const map = new Map<string, string>();
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from('university_reference')
      .select('university_name, school_province')
      .range(from, from + PAGE_SIZE - 1);
    if (error || !data || data.length === 0) break;
    for (const row of data) {
      if (row.university_name && row.school_province) {
        map.set((row.university_name as string).trim(), row.school_province as string);
      }
    }
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  universityProvinceCache = map;
  return map;
}

// ─── Section config ───────────────────────────────────────────────────────────

const SECTIONS = [
  {
    key:        'reach'  as const,
    label:      '冲',
    fixedRows:  3,
    rowBg:      '#fdeaea',
    labelColor: '#b43b2d',
    border:     '#e7b5b5',
    nameColor:  '#b43b2d',
  },
  {
    key:        'match'  as const,
    label:      '稳',
    fixedRows:  5,
    rowBg:      '#eef4ff',
    labelColor: '#295fa8',
    border:     '#b8ccec',
    nameColor:  '#295fa8',
  },
  {
    key:        'safety' as const,
    label:      '保',
    fixedRows:  6,
    rowBg:      '#eef9f1',
    labelColor: '#2d8a4d',
    border:     '#b8dfc3',
    nameColor:  '#2d8a4d',
  },
];

const EMPTY_MSG = '没有符合条件的学校';

// ─── Component ────────────────────────────────────────────────────────────────

export default function RecommendationPage() {
  const [province, setProvince]                 = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [score, setScore]                       = useState('');
  const [reach, setReach]                       = useState<Rec[]>([]);
  const [match, setMatch]                       = useState<Rec[]>([]);
  const [safety, setSafety]                     = useState<Rec[]>([]);
  const [isSubmitting, setIsSubmitting]         = useState(false);
  const [fetchError, setFetchError]             = useState<string | null>(null);

  const toggleSubject = (s: string) =>
    setSelectedSubjects(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const handleRecommend = async () => {
    setIsSubmitting(true);
    setFetchError(null);
    setReach([]); setMatch([]); setSafety([]);
   const scoreBucket = Number(score);

  const cacheKey =
    (province || "") +
    "|" +
    scoreBucket +
    "|" +
    [...selectedSubjects]
      .sort()
      .join(",");
    const cached =
    recommendationCache.get(cacheKey);

  if (cached) {
    setReach(cached.reach);
    setMatch(cached.match);
    setSafety(cached.safety);

    setIsSubmitting(false);
    return;
  }

    const S = Number(score);

    const [{ rows, error: err1 }, uniProvinceMap] = await Promise.all([
      fetchAllRows(province || null,S),
      fetchUniversityProvinces(),
    ]);

    if (err1) { setFetchError(err1); setIsSubmitting(false); return; }

    let workRows = rows;
    if (workRows.length === 0) {
      const { rows: all, error: err2 } = await fetchAllRows(null, S);
      if (err2) { setFetchError(err2); setIsSubmitting(false); return; }
      workRows = all;
    }

    let filtered = workRows.filter(r => subjectMatches(r.subject_requirement, selectedSubjects));
    if (filtered.length === 0) filtered = workRows;

    const deduped = dedupByUniversity(filtered, S);
    const  rankedRecs= sortByProximity(
  deduped.map(r => toRec(r, S, province, uniProvinceMap))
);

    const bucket = (
  lo: number,
  hi: number,
  fixedRows: number
) =>
  rankedRecs
    .filter(r => r.min_score >= lo && r.min_score <= hi)
    .slice(0, fixedRows * 2);
    const fillBucket = (
  startLo: number,
  startHi: number,
  target: number
) => {
  let lo = startLo;
  let hi = startHi;

  let result = bucket(lo, hi, target);

  while (result.length < target && lo > 0) {
  lo -= 50;
  hi += 20;

  result = bucket(lo, hi, target);
}
  return result;
};

 let reachList = fillBucket(
  S + 1,
  S + 20,
  3
);

let matchList = fillBucket(
  S - 10,
  S,
  5
);

let safetyList = fillBucket(
  S - 30,
  S - 11,
  6
);
const reachNames = new Set(
  reachList.map(r => r.university_name)
);

matchList = matchList.filter(
  r => !reachNames.has(r.university_name)
);

if (matchList.length < 5) {

  const used = new Set([
    ...reachList.map(r => r.university_name),
    ...matchList.map(r => r.university_name),
  ]);

  const extra = rankedRecs
    .filter(r => !used.has(r.university_name))
    .slice(0, 5 - matchList.length);

  matchList = [...matchList, ...extra];
}
const usedNames = new Set([
  ...reachList.map(r => r.university_name),
  ...matchList.map(r => r.university_name),
]);

safetyList = safetyList.filter(
  r => !usedNames.has(r.university_name)
);
if (safetyList.length < 6) {
  const used = new Set([
    ...reachList.map(r => r.university_name),
    ...matchList.map(r => r.university_name),
    ...safetyList.map(r => r.university_name),
  ]);

  const extra = rankedRecs
  .filter(r => !used.has(r.university_name))
  .slice(0, 6 - safetyList.length);

safetyList = [...safetyList, ...extra];
}
setReach(reachList);
setMatch(matchList);
setSafety(safetyList);
recommendationCache.set(
  cacheKey,
  {
    reach: reachList,
    match: matchList,
    safety: safetyList,
  }
);
    setIsSubmitting(false);
  };

  const isFormValid = !!(province && selectedSubjects.length > 0 && score && Number(score) > 0);

  const allRecs = { reach, match, safety };

  const sections = SECTIONS.map(cfg => {
    const recs   = allRecs[cfg.key];
    const local  = recs.filter(r =>  r.is_local).slice(0, cfg.fixedRows);
    const remote = recs.filter(r => !r.is_local).slice(0, cfg.fixedRows);
    // Height driven by whichever column has more results; minimum 1 for the empty message
    const rowCount = Math.max(local.length, remote.length, 1);
    return { cfg, local, remote, rowCount };
  });

  // ─── Styles ──────────────────────────────────────────────────────────────────

  const inputBase: React.CSSProperties = {
    height:       20,
    border:       '1px solid #b0b8c8',
    outline:      'none',
    fontSize:     11,
    padding:      '0 5px',
    boxSizing:    'border-box',
    borderRadius: 0,
  };

  const hdrTh: React.CSSProperties = {
    background:    '#3f7fd6',
    color:         '#fff',
    fontSize:      14,
    fontWeight:    'bold',
    textAlign:     'center',
    border:        '1px solid #2d6cbf',
    padding:       '3px 4px',
    letterSpacing: 2,
  };

  return (
    <div
      style={{
        display:       'flex',
        flexDirection: 'column',
        height:        '100dvh',
        maxHeight:     575,
        maxWidth:      430,
        margin:        '0 auto',
        background:    '#fff',
        fontFamily:    '"Microsoft YaHei", "微软雅黑", SimSun, "宋体", "PingFang SC", sans-serif',
        overflow:      'hidden',
      }}
    >
      {/* ── Search bar — two compact rows for 390px mobile ─────────────────── */}
      <div
        style={{
          flexShrink:   0,
          background:   '#f5f6fa',
          borderBottom: '2px solid #3f7fd6',
          padding:      '4px 8px 3px',
        }}
      >
        {/* Row 1: Province + Score + Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
          <span style={{ fontSize: 11, color: '#444', whiteSpace: 'nowrap' }}>省份：</span>
          <select
            value={province}
            onChange={e => setProvince(e.target.value)}
            style={{
              ...inputBase,
              background: '#3f7fd6',
              color:      '#fff',
              width:      72,
              height:     20,
              fontSize:   11,
              cursor:     'pointer',
            }}
          >
            <option value="" style={{ color: '#333', background: '#fff' }}>请选择</option>
            {provinces.map(p => (
              <option key={p} value={p} style={{ color: '#333', background: '#fff' }}>{p}</option>
            ))}
          </select>

          <span style={{ fontSize: 11, color: '#444', whiteSpace: 'nowrap' }}>分数：</span>
          <input
            type="number"
            value={score}
            onChange={e => setScore(e.target.value)}
            placeholder="分数"
            min={0}
            max={900}
            style={{ ...inputBase, background: '#fff', color: '#111', width: 65, height: 20, fontSize: 11 }}
          />

          <button
            onClick={handleRecommend}
            disabled={!isFormValid || isSubmitting}
            style={{
              marginLeft:    'auto',
              background:    isFormValid && !isSubmitting ? '#c93b2f' : '#c08880',
              color:         '#fff',
              border:        'none',
              borderRadius:  0,
              fontSize:      11,
              fontWeight:    'bold',
              padding:       '0 10px',
              height:        20,
              cursor:        isFormValid && !isSubmitting ? 'pointer' : 'not-allowed',
              letterSpacing: 2,
              whiteSpace:    'nowrap',
            }}
          >
            {isSubmitting ? '…' : '查询'}
          </button>
        </div>

        {/* Row 2: Subjects */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          <span style={{ fontSize: 11, color: '#444', whiteSpace: 'nowrap', marginRight: 4 }}>选科：</span>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'nowrap' }}>
            {ALL_SUBJECTS.map(s => (
              <label
                key={s}
                style={{
                  display:    'flex',
                  alignItems: 'center',
                  gap:        2,
                  cursor:     'pointer',
                  userSelect: 'none',
                  fontSize:   11,
                  color:      selectedSubjects.includes(s) ? '#1a4fa0' : '#444',
                  fontWeight: selectedSubjects.includes(s) ? 'bold' : 'normal',
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedSubjects.includes(s)}
                  onChange={() => toggleSubject(s)}
                  style={{ width: 11, height: 11, accentColor: '#3f7fd6', cursor: 'pointer', margin: 0 }}
                />
                {s}
              </label>
            ))}
          </div>
        </div>

        {fetchError && (
          <div style={{ fontSize: 11, color: '#c0392b', paddingTop: 3 }}>{fetchError}</div>
        )}
      </div>

      {/* ── Recommendation table — always rendered, fills remaining height ── */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <table
          style={{
            flex:           1,
            width:          '100%',
            height:         '100%',
            borderCollapse: 'collapse',
            tableLayout:    'fixed',
          }}
        >
          <colgroup>
            <col style={{ width: '12%' }} />
            <col style={{ width: '44%' }} />
            <col style={{ width: '44%' }} />
          </colgroup>

          <thead>
            <tr>
              <th style={hdrTh}>层次</th>
              <th style={hdrTh}>本省院校</th>
              <th style={hdrTh}>外省院校</th>
            </tr>
          </thead>

          <tbody>
            {sections.map(({ cfg, local, remote, rowCount }) =>
              Array.from({ length: rowCount }, (_, i) => {
                const loc = local[i]  ?? null;
                const rem = remote[i] ?? null;

                // Show EMPTY_MSG only on row 0 when the entire column has no results
                const locText  = local.length === 0 && i === 0 ? EMPTY_MSG : (loc?.university_name ?? '');
                const remText  = remote.length === 0 && i === 0 ? EMPTY_MSG : (rem?.university_name ?? '');
                const locIsMsg = local.length === 0 && i === 0;
                const remIsMsg = remote.length === 0 && i === 0;

                return (
                  <tr key={`${cfg.key}-${i}`} style={{ background: cfg.rowBg }}>

                    {/* Level label — spans all rows in this section */}
                    {i === 0 && (
                      <td
                        rowSpan={rowCount}
                        style={{
                          background:    cfg.rowBg,
                          border:        `1px solid ${cfg.border}`,
                          textAlign:     'center',
                          verticalAlign: 'middle',
                          color:         cfg.labelColor,
                          fontWeight:    'bold',
                          fontSize:      24,
                          padding:       0,
                          letterSpacing: 0,
                        }}
                      >
                        {cfg.label}
                      </td>
                    )}

                    {/* Local school */}
                    <td
                      style={{
                        border:        `1px solid ${cfg.border}`,
                        padding:       '2px 7px',
                        fontSize:      locIsMsg ? 10 : 13,
                        color:         locIsMsg ? '#aaa' : cfg.nameColor,
                        verticalAlign: 'middle',
                        overflow:      'hidden',
                        textOverflow:  'ellipsis',
                        whiteSpace:    'nowrap',
                        textAlign:     locIsMsg ? 'center' : 'left',
                      }}
                      title={loc?.university_name}
                    >
                      {locText}
                    </td>

                    {/* Remote school */}
                    <td
                      style={{
                        border:        `1px solid ${cfg.border}`,
                        padding:       '2px 7px',
                        fontSize:      remIsMsg ? 10 : 13,
                        color:         remIsMsg ? '#aaa' : cfg.nameColor,
                        verticalAlign: 'middle',
                        overflow:      'hidden',
                        textOverflow:  'ellipsis',
                        whiteSpace:    'nowrap',
                        textAlign:     remIsMsg ? 'center' : 'left',
                      }}
                      title={rem?.university_name}
                    >
                      {remText}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
