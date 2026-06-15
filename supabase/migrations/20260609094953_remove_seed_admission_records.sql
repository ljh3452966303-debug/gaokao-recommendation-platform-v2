-- Remove the original seed records that have university_id FK references.
-- These 30 rows are from the initial schema migration and show hardcoded
-- universities (北京大学, 清华大学, etc.) that conflict with imported data.
-- All real admission data is now in the 8435 imported flat rows.
DELETE FROM admission_records WHERE university_id IS NOT NULL;
