import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
);

export interface DbUser {
  id: string;
  auth_id: string | null;
  name: string;
  email: string | null;
  phone: string;
  province: string;
  score: number | null;
  role: 'user' | 'admin' | 'super_admin';
  status: 'active' | 'disabled';
  created_at: string;
}
