/*
# Clean slate: drop all custom auth triggers, functions, and FKs

## Changes
1. Drop trigger `on_auth_user_created` from auth.users — removes all custom hook
   interference with Supabase Auth login/signup flow.
2. Drop function `handle_new_auth_user()` — no longer needed; profile creation
   is handled in the frontend after signUp.
3. Drop FK constraint `users_auth_id_fkey` if it still exists — cross-schema FK
   from public.users → auth.users causes GoTrue schema introspection failures.

## No data is lost. Only constraint definitions and trigger code are removed.
*/

-- 1. Drop the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- 2. Drop the function
DROP FUNCTION IF EXISTS public.handle_new_auth_user();

-- 3. Drop FK (belt-and-suspenders — already dropped in previous migration)
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_auth_id_fkey;
