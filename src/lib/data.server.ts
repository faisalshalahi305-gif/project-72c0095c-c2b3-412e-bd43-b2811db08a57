import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
export function userClient(token: string) {
 const url = process.env['SUPABASE_URL'] || import.meta.env['VITE_SUPABASE_URL'];
 const key = process.env['SUPABASE_PUBLISHABLE_KEY'] || import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
 return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
}
export function checked<T>(result: { data: T; error: { message: string } | null }): T {
 if (result.error) { console.error('Training data error:',result.error.message); throw new Error('تعذر حفظ أو قراءة البيانات. حاول مرة أخرى.'); }
 return result.data;
}
