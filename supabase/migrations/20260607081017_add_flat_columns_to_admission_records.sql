/*
# Add flat columns to admission_records for Excel import

Imported Excel rows do not have university_id / major_id FK references.
Instead they carry plain-text fields (university_name, subject_requirement).

Changes:
1. university_id and major_id become nullable so rows can exist without FK references.
2. university_name text  — imported university name (coalesces with universities.name in queries)
3. subject_requirement text — imported major / subject name
4. province gets a server-side default '全国' so rows without a province column import cleanly.
5. Indexes on university_name and year for fast recommendation queries.
*/

-- 1. Allow FK columns to be NULL (legacy seed rows keep their values)
ALTER TABLE admission_records
  ALTER COLUMN university_id DROP NOT NULL,
  ALTER COLUMN major_id      DROP NOT NULL;

-- 2. Add flat text columns
ALTER TABLE admission_records
  ADD COLUMN IF NOT EXISTS university_name     text,
  ADD COLUMN IF NOT EXISTS subject_requirement text;

-- 3. Default province so import rows can omit it
ALTER TABLE admission_records
  ALTER COLUMN province SET DEFAULT '全国';

-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_admission_uni_name
  ON admission_records(university_name)
  WHERE university_name IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_admission_year_score
  ON admission_records(year, min_score DESC);
