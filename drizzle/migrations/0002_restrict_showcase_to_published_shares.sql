ALTER TABLE public.wardrobe_shares ADD COLUMN is_published boolean NOT NULL DEFAULT false;
UPDATE public.wardrobe_shares SET is_published = true;
GRANT SELECT (is_published) ON public.wardrobe_shares TO anon;
DROP POLICY share_read ON public.wardrobe_shares;
CREATE POLICY share_public_read ON public.wardrobe_shares FOR SELECT TO anon USING (is_published = true);
CREATE POLICY share_authenticated_read ON public.wardrobe_shares FOR SELECT TO authenticated USING (is_published = true OR user_id = (select auth.uid()));
COMMENT ON COLUMN public.wardrobe_shares.is_published IS 'Explicit publication consent; unpublished shares are visible only to their owner.';