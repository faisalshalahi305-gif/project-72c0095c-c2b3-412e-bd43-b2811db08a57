ALTER TABLE public.attempts ADD COLUMN IF NOT EXISTS question_times jsonb NOT NULL DEFAULT '{}'::jsonb;
CREATE INDEX IF NOT EXISTS attempts_owner_finished_created_idx ON public.attempts(owner_id, finished, created_at DESC, id);
CREATE OR REPLACE FUNCTION public.record_question_progress(p_attempt_id uuid, p_question_id uuid, p_answer integer DEFAULT NULL, p_seconds integer DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE a public.attempts; result jsonb;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;
IF p_answer IS NOT NULL AND (p_answer < 0 OR p_answer > 3) THEN RAISE EXCEPTION 'Invalid answer'; END IF;
IF p_seconds IS NOT NULL AND (p_seconds < 0 OR p_seconds > 86400) THEN RAISE EXCEPTION 'Invalid duration'; END IF;
SELECT * INTO a FROM public.attempts WHERE id = p_attempt_id AND owner_id = (select auth.uid()) FOR UPDATE;
IF NOT FOUND OR a.finished THEN RAISE EXCEPTION 'Attempt unavailable'; END IF;
IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(a.questions) q WHERE q->>'id' = p_question_id::text) THEN RAISE EXCEPTION 'Question unavailable'; END IF;
UPDATE public.attempts SET answers = CASE WHEN p_answer IS NULL THEN a.answers ELSE jsonb_set(a.answers, ARRAY[p_question_id::text], to_jsonb(p_answer)) END, question_times = CASE WHEN p_seconds IS NULL THEN a.question_times ELSE jsonb_set(a.question_times, ARRAY[p_question_id::text], to_jsonb(greatest(coalesce((a.question_times->>p_question_id::text)::integer, 0), p_seconds))) END WHERE id = a.id RETURNING jsonb_build_object('answers', answers, 'question_times', question_times) INTO result;
RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.record_question_progress(uuid,uuid,integer,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_question_progress(uuid,uuid,integer,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.get_training_insights() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
WITH completed AS (SELECT id,title,created_at,questions,answers,question_times FROM public.attempts WHERE owner_id = (select auth.uid()) AND finished),
items AS (SELECT a.id,a.created_at,q->>'ruleId' rule_id,q->>'id' question_id,coalesce((a.answers->> (q->>'id'))::integer = (q->>'correct')::integer, false) correct, a.answers ? (q->>'id') answered, (a.question_times->>(q->>'id'))::integer seconds FROM completed a CROSS JOIN LATERAL jsonb_array_elements(a.questions) q),
per_attempt AS (SELECT rule_id,id,created_at,count(*) total,count(*) FILTER(WHERE correct) correct,count(*) FILTER(WHERE NOT correct) wrong FROM items GROUP BY rule_id,id,created_at),
latest AS (SELECT DISTINCT ON(rule_id) rule_id,wrong latest_wrong,created_at last_at FROM per_attempt ORDER BY rule_id,created_at DESC,id DESC),
stats AS (SELECT i.rule_id,count(*) total,count(*) FILTER(WHERE i.correct) correct,count(*) FILTER(WHERE NOT i.correct) wrong,count(*) FILTER(WHERE NOT i.answered) unanswered,count(*) FILTER(WHERE i.seconds IS NOT NULL) timed,round(avg(i.seconds)::numeric,1) average_seconds,max(i.created_at) FILTER(WHERE NOT i.correct) last_wrong FROM items i GROUP BY i.rule_id),
rule_rows AS (SELECT jsonb_build_object('ruleId',r.id,'total',coalesce(s.total,0),'correct',coalesce(s.correct,0),'wrong',coalesce(s.wrong,0),'unanswered',coalesce(s.unanswered,0),'timed',coalesce(s.timed,0),'averageSeconds',s.average_seconds,'lastWrong',s.last_wrong,'latestWrong',coalesce(l.latest_wrong,0),'lastAt',l.last_at) data FROM public.book_rules r LEFT JOIN stats s ON s.rule_id = r.id::text LEFT JOIN latest l ON l.rule_id = r.id::text WHERE (r.owner_id IS NULL OR r.owner_id = (select auth.uid()))),
recent AS (SELECT a.id,a.title,a.created_at,jsonb_array_length(a.questions) total,(SELECT count(*) FROM jsonb_array_elements(a.questions) q WHERE (a.answers->>(q->>'id'))::integer = (q->>'correct')::integer) score FROM completed a ORDER BY a.created_at DESC,a.id DESC LIMIT 10)
SELECT jsonb_build_object('rules',coalesce((SELECT jsonb_agg(data) FROM rule_rows),'[]'::jsonb),'recent',coalesce((SELECT jsonb_agg(jsonb_build_object('id',id,'title',title,'created_at',created_at,'total',total,'score',score) ORDER BY created_at,id) FROM recent),'[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.get_training_insights() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_training_insights() TO authenticated;