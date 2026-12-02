CREATE TABLE public.feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  hoped_for text NOT NULL DEFAULT '',
  annoyance text NOT NULL DEFAULT '',
  recommendation smallint NOT NULL CHECK (recommendation BETWEEN 0 AND 10),
  quote_with_first_name boolean NOT NULL DEFAULT false,
  founding_tester boolean NOT NULL DEFAULT false,
  page_path text NOT NULL,
  utm_source text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.feedback TO authenticated;
GRANT INSERT ON public.feedback TO anon;
GRANT ALL ON public.feedback TO service_role;

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY feedback_anonymous_insert
ON public.feedback FOR INSERT TO anon
WITH CHECK (user_id IS NULL);

CREATE POLICY feedback_owner_insert
ON public.feedback FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()));

CREATE POLICY feedback_admin_select
ON public.feedback FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX feedback_user_id_idx ON public.feedback (user_id);
CREATE INDEX feedback_founding_created_idx ON public.feedback (created_at) WHERE founding_tester = true;

COMMENT ON TABLE public.feedback IS 'Private feedback responses. Public founding-tester names require founding_tester consent and a server-side first-name projection.';