/*
# Create core schema: users, universities, majors, admission_records

## Summary
Sets up the four core tables for the 高考志愿助手 (Gaokao Volunteer Assistant) application.

## New Tables

### 1. users
Stores student/admin accounts managed in the Admin Dashboard.
- id (uuid, PK)
- name (text) — display name
- phone (text) — phone number
- province (text) — home province
- score (int, nullable) — gaokao score
- role (text) — 'user' or 'admin'
- status (text) — 'active' or 'disabled'
- created_at (timestamptz)

### 2. universities
Reference table of Chinese universities.
- id (uuid, PK)
- name (text, unique) — university name
- province (text) — location
- tier (text) — '985', '211', '双一流', '普通本科', etc.
- type (text) — '综合', '理工', '师范', etc.
- created_at (timestamptz)

### 3. majors
Reference table of academic majors.
- id (uuid, PK)
- name (text, unique) — major name
- category (text) — broad category (e.g. 工学, 理学)
- created_at (timestamptz)

### 4. admission_records
Historical admission score records linking universities, majors, and provinces.
- id (uuid, PK)
- university_id (uuid, FK → universities)
- major_id (uuid, FK → majors)
- province (text) — the province this record applies to
- year (int) — admission year
- min_score (int) — minimum score for admission
- rank (int, nullable) — rank cutoff
- created_at (timestamptz)

## Security
- RLS enabled on all 4 tables.
- Single-tenant (no auth) — anon + authenticated roles get full CRUD.
- USING (true) / WITH CHECK (true) is acceptable because this is an admin-operated app with no per-user data isolation.

## Seed Data
Inserts realistic sample data for universities, majors, and admission_records.
*/

-- ===== users =====
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  province text NOT NULL DEFAULT '未知',
  score integer,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_users" ON users;
CREATE POLICY "anon_select_users" ON users FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_users" ON users;
CREATE POLICY "anon_insert_users" ON users FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_users" ON users;
CREATE POLICY "anon_update_users" ON users FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_users" ON users;
CREATE POLICY "anon_delete_users" ON users FOR DELETE TO anon, authenticated USING (true);

-- ===== universities =====
CREATE TABLE IF NOT EXISTS universities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  province text NOT NULL,
  tier text NOT NULL DEFAULT '普通本科',
  type text NOT NULL DEFAULT '综合',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE universities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_universities" ON universities;
CREATE POLICY "anon_select_universities" ON universities FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_universities" ON universities;
CREATE POLICY "anon_insert_universities" ON universities FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_universities" ON universities;
CREATE POLICY "anon_update_universities" ON universities FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_universities" ON universities;
CREATE POLICY "anon_delete_universities" ON universities FOR DELETE TO anon, authenticated USING (true);

-- ===== majors =====
CREATE TABLE IF NOT EXISTS majors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT '工学',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE majors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_majors" ON majors;
CREATE POLICY "anon_select_majors" ON majors FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_majors" ON majors;
CREATE POLICY "anon_insert_majors" ON majors FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_majors" ON majors;
CREATE POLICY "anon_update_majors" ON majors FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_majors" ON majors;
CREATE POLICY "anon_delete_majors" ON majors FOR DELETE TO anon, authenticated USING (true);

-- ===== admission_records =====
CREATE TABLE IF NOT EXISTS admission_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  major_id uuid NOT NULL REFERENCES majors(id) ON DELETE CASCADE,
  province text NOT NULL,
  year integer NOT NULL DEFAULT 2025,
  min_score integer NOT NULL,
  rank integer,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admission_province ON admission_records(province);
CREATE INDEX IF NOT EXISTS idx_admission_score ON admission_records(min_score);
CREATE INDEX IF NOT EXISTS idx_admission_year ON admission_records(year);

ALTER TABLE admission_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_admission_records" ON admission_records;
CREATE POLICY "anon_select_admission_records" ON admission_records FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_admission_records" ON admission_records;
CREATE POLICY "anon_insert_admission_records" ON admission_records FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_admission_records" ON admission_records;
CREATE POLICY "anon_update_admission_records" ON admission_records FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_admission_records" ON admission_records;
CREATE POLICY "anon_delete_admission_records" ON admission_records FOR DELETE TO anon, authenticated USING (true);

-- ===== SEED: users =====
INSERT INTO users (name, phone, province, score, role, status, created_at) VALUES
  ('张三', '13812341234', '北京', 685, 'user', 'active', '2026-05-15'),
  ('李四', '13956785678', '上海', 642, 'user', 'active', '2026-05-16'),
  ('王五', '13790129012', '广东', 598, 'user', 'disabled', '2026-05-17'),
  ('赵六', '13634563456', '浙江', 710, 'admin', 'active', '2026-05-10'),
  ('孙七', '13578907890', '江苏', 556, 'user', 'active', '2026-05-18'),
  ('周八', '13423452345', '四川', 623, 'user', 'active', '2026-05-19'),
  ('吴九', '13367896789', '湖北', NULL, 'user', 'disabled', '2026-05-20'),
  ('郑十', '13201230123', '山东', 580, 'user', 'active', '2026-05-21')
ON CONFLICT DO NOTHING;

-- ===== SEED: universities =====
INSERT INTO universities (name, province, tier, type) VALUES
  ('北京大学', '北京', '985,211,双一流', '综合'),
  ('清华大学', '北京', '985,211,双一流', '理工'),
  ('复旦大学', '上海', '985,211,双一流', '综合'),
  ('浙江大学', '浙江', '985,211,双一流', '综合'),
  ('南京大学', '江苏', '985,211,双一流', '综合'),
  ('武汉大学', '湖北', '985,211,双一流', '综合'),
  ('华中科技大学', '湖北', '985,211,双一流', '理工'),
  ('西安交通大学', '陕西', '985,211,双一流', '理工'),
  ('中山大学', '广东', '985,211,双一流', '综合'),
  ('同济大学', '上海', '985,211,双一流', '理工'),
  ('哈尔滨工业大学', '黑龙江', '985,211,双一流', '理工'),
  ('北京航空航天大学', '北京', '985,211,双一流', '理工'),
  ('天津大学', '天津', '985,211,双一流', '理工'),
  ('厦门大学', '福建', '985,211,双一流', '综合'),
  ('山东大学', '山东', '985,211,双一流', '综合')
ON CONFLICT (name) DO NOTHING;

-- ===== SEED: majors =====
INSERT INTO majors (name, category) VALUES
  ('计算机科学与技术', '工学'),
  ('软件工程', '工学'),
  ('人工智能', '工学'),
  ('电子信息工程', '工学'),
  ('数据科学与大数据', '工学'),
  ('信息安全', '工学'),
  ('网络工程', '工学'),
  ('自动化', '工学'),
  ('机械工程', '工学'),
  ('经济学', '经济学'),
  ('金融学', '经济学'),
  ('法学', '法学'),
  ('医学', '医学'),
  ('材料科学与工程', '工学')
ON CONFLICT (name) DO NOTHING;

-- ===== SEED: admission_records =====
-- We use CTEs to look up IDs by name for reliable inserts
WITH u AS (SELECT id, name FROM universities),
     m AS (SELECT id, name FROM majors)
INSERT INTO admission_records (university_id, major_id, province, year, min_score, rank)
SELECT u.id, m.id, r.province, r.year, r.min_score, r.rank
FROM (VALUES
  ('北京大学',           '计算机科学与技术', '北京', 2025, 690, 120),
  ('北京大学',           '计算机科学与技术', '上海', 2025, 695, 100),
  ('北京大学',           '计算机科学与技术', '广东', 2025, 698, 90),
  ('北京大学',           '人工智能',         '北京', 2025, 688, 140),
  ('清华大学',           '电子信息工程',     '北京', 2025, 692, 110),
  ('清华大学',           '电子信息工程',     '上海', 2025, 697, 95),
  ('清华大学',           '计算机科学与技术', '北京', 2025, 694, 105),
  ('复旦大学',           '人工智能',         '北京', 2025, 676, 280),
  ('复旦大学',           '人工智能',         '上海', 2025, 670, 350),
  ('复旦大学',           '软件工程',         '广东', 2025, 674, 300),
  ('浙江大学',           '软件工程',         '北京', 2025, 672, 330),
  ('浙江大学',           '软件工程',         '上海', 2025, 668, 380),
  ('浙江大学',           '数据科学与大数据', '浙江', 2025, 660, 450),
  ('南京大学',           '数据科学与大数据', '北京', 2025, 665, 420),
  ('南京大学',           '数据科学与大数据', '江苏', 2025, 655, 500),
  ('武汉大学',           '信息安全',         '北京', 2025, 655, 510),
  ('武汉大学',           '信息安全',         '湖北', 2025, 645, 620),
  ('武汉大学',           '信息安全',         '广东', 2025, 658, 490),
  ('华中科技大学',       '计算机科学与技术', '北京', 2025, 640, 750),
  ('华中科技大学',       '计算机科学与技术', '湖北', 2025, 628, 900),
  ('华中科技大学',       '自动化',           '广东', 2025, 635, 800),
  ('西安交通大学',       '电子信息工程',     '北京', 2025, 638, 780),
  ('西安交通大学',       '电子信息工程',     '陕西', 2025, 620, 1000),
  ('西安交通大学',       '机械工程',         '上海', 2025, 633, 830),
  ('中山大学',           '网络工程',         '北京', 2025, 630, 880),
  ('中山大学',           '网络工程',         '广东', 2025, 618, 1100),
  ('中山大学',           '金融学',           '广东', 2025, 625, 950),
  ('同济大学',           '机械工程',         '北京', 2025, 635, 810),
  ('哈尔滨工业大学',     '软件工程',         '北京', 2025, 628, 910),
  ('北京航空航天大学',   '自动化',           '北京', 2025, 668, 390)
) AS r(uni_name, major_name, province, year, min_score, rank)
JOIN u ON u.name = r.uni_name
JOIN m ON m.name = r.major_name
ON CONFLICT DO NOTHING;
