import { supabase } from '@/integrations/supabase/client';
let pending: Promise<void> | undefined;
export function ensureSession() {
  if (pending) return pending;
  pending = (async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw new Error('تعذر تهيئة الحفظ الخاص. حاول تحديث الصفحة.');
    }
  })().finally(() => { pending = undefined; });
  return pending;
}
