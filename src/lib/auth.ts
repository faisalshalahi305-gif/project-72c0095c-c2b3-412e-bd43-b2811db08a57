import { createMiddleware } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';
export const privateSession = createMiddleware({ type: 'function' })
 .client(async ({ next }) => {
   const { ensureSession } = await import('./session');
   const { supabase } = await import('@/integrations/supabase/client');
   await ensureSession();
   const { data } = await supabase.auth.getSession();
   return next({ headers: { Authorization: `Bearer ${data.session?.access_token ?? ''}` } });
 })
 .server(async ({ next }) => {
   const token = getRequestHeader('Authorization')?.replace(/^Bearer /, '');
   const { userClient } = await import('./data.server');
   if (!token) throw new Error('تعذر التحقق من جلسة الحفظ الخاصة.');
   const db = userClient(token);
   const { data, error } = await db.auth.getUser(token);
   if (error || !data.user) throw new Error('انتهت جلسة الحفظ. أعد فتح الصفحة.');
   return next({ context: { db, userId: data.user.id } });
 });
