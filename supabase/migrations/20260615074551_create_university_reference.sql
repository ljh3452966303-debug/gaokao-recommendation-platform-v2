
CREATE TABLE IF NOT EXISTS university_reference (
  id               SERIAL PRIMARY KEY,
  university_name  TEXT NOT NULL UNIQUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE university_reference ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_university_reference" ON university_reference
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "insert_university_reference" ON university_reference
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "update_university_reference" ON university_reference
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "delete_university_reference" ON university_reference
  FOR DELETE TO authenticated USING (true);

INSERT INTO university_reference (university_name)
SELECT DISTINCT TRIM(university_name)
FROM admission_records
WHERE university_name IS NOT NULL AND TRIM(university_name) <> ''
ORDER BY TRIM(university_name);
