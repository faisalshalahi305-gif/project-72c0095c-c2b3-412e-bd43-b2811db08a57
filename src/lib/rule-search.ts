import { z } from 'zod';
// Router search parsing can decode a numeric query as a number on reload.
export const ruleSearchSchema = z.object({ q: z.coerce.string().optional() });
export const masterySearchSchema = ruleSearchSchema.extend({ level: z.string().optional() });
