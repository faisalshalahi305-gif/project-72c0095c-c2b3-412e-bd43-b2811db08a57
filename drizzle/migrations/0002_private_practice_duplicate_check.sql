CREATE OR REPLACE FUNCTION public.find_seen_training_questions(p_texts text[]) RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
SELECT coalesce(jsonb_agg(t.text),'[]'::jsonb) FROM (SELECT DISTINCT unnest(p_texts) text) t WHERE cardinality(p_texts) <= 200 AND EXISTS (SELECT 1 FROM public.attempts a CROSS JOIN LATERAL jsonb_array_elements(a.questions) q WHERE a.owner_id = (select auth.uid()) AND q->>'text' = t.text);
$$;
REVOKE ALL ON FUNCTION public.find_seen_training_questions(text[]) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.find_seen_training_questions(text[]) TO authenticated;