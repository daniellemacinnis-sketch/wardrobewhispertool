ALTER TABLE public.profiles ADD COLUMN colour_palette jsonb;
ALTER TABLE public.profiles ADD COLUMN colour_quiz_completed_at timestamptz;
COMMENT ON COLUMN public.profiles.colour_palette IS 'Private Colour palette quiz answers and seasonal result, saved by the owner.';
COMMENT ON COLUMN public.profiles.colour_quiz_completed_at IS 'When the owner first finished the Colour palette quiz.';