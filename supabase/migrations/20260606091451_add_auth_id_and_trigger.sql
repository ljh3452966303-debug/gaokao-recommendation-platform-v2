/*
# Add auth_id to users table + auto-profile trigger

## Changes

### Modified Tables
- `users`: add `auth_id` (uuid, nullable, FK → auth.users) — links app profile to Supabase Auth identity.
  Nullable so existing seeded rows are preserved. New signups will have this populated by the trigger.
- `users`: add `email` (text, nullable) — stored alongside phone for auth-based login.

### New Database Function + Trigger
- `handle_new_auth_user()`: fires AFTER INSERT on auth.users, inserts a row into public.users
  with auth_id, email, name defaulting to the email prefix, role='user', status='active'.
  Prevents duplicate inserts via ON CONFLICT (auth_id) DO NOTHING.

### Security
- No RLS changes; existing policies remain.
- The function runs as SECURITY DEFINER to allow inserting into public.users from auth context.
*/

-- Add auth_id column (links to Supabase Auth)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'auth_id'
  ) THEN
    ALTER TABLE users ADD COLUMN auth_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add email column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'email'
  ) THEN
    ALTER TABLE users ADD COLUMN email text;
  END IF;
END $$;

-- Trigger function: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (auth_id, email, name, phone, province, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'province', '未知'),
    'user',
    'active'
  )
  ON CONFLICT (auth_id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Attach trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
