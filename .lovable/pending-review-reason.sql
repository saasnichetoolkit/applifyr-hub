ALTER TABLE public.apps ADD COLUMN IF NOT EXISTS review_reason text;
COMMENT ON COLUMN public.apps.review_reason IS 'AI or administrator explanation, shown to the submitter and administrators.';
