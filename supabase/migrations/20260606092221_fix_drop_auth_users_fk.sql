/*
# Fix: Drop cross-schema FK from public.users to auth.users

## Problem
The column `public.users.auth_id` had a FOREIGN KEY constraint referencing `auth.users(id)`.
This cross-schema FK causes Supabase Auth (GoTrue) to fail with "Database error querying schema"
during every login attempt, because GoTrue's schema introspection traverses FK relationships
and cannot properly resolve the public→auth cross-schema reference.

## Changes
- DROP the FK constraint `users_auth_id_fkey` on `public.users`.
- KEEP the UNIQUE constraint `users_auth_id_key` — data integrity is maintained by the
  trigger + application logic, not a DB-level FK.

## No data is lost. Only the constraint definition is removed.
*/

ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_auth_id_fkey;
