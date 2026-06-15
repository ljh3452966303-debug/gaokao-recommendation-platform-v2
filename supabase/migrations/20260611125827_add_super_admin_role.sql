-- Expand role CHECK constraint to include super_admin
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('user', 'admin', 'super_admin'));

-- Add RLS policy: only a super_admin can modify a super_admin row
-- (users table currently has permissive USING(true) policies — we replace
--  the UPDATE and DELETE policies with guarded versions)

DROP POLICY IF EXISTS "anon_update_users" ON users;
CREATE POLICY "anon_update_users" ON users FOR UPDATE
  TO anon, authenticated
  USING (
    -- Allow if target row is NOT a super_admin, or if caller IS a super_admin
    role <> 'super_admin'
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'super_admin'
    )
  )
  WITH CHECK (
    role <> 'super_admin'
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'super_admin'
    )
  );

DROP POLICY IF EXISTS "anon_delete_users" ON users;
CREATE POLICY "anon_delete_users" ON users FOR DELETE
  TO anon, authenticated
  USING (
    role <> 'super_admin'
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'super_admin'
    )
  );

-- Also block INSERT of super_admin rows by non-super_admins
DROP POLICY IF EXISTS "anon_insert_users" ON users;
CREATE POLICY "anon_insert_users" ON users FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    role <> 'super_admin'
    OR EXISTS (
      SELECT 1 FROM users u
      WHERE u.auth_id = auth.uid()
        AND u.role = 'super_admin'
    )
  );
