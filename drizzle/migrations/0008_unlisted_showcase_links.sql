ALTER TABLE public.wardrobe_shares ADD COLUMN listed boolean NOT NULL DEFAULT true;

DROP POLICY IF EXISTS share_public_read ON public.wardrobe_shares;
CREATE POLICY share_public_read ON public.wardrobe_shares FOR SELECT TO anon
  USING (is_published = true AND listed = true);

DROP POLICY IF EXISTS share_authenticated_read ON public.wardrobe_shares;
CREATE POLICY share_authenticated_read ON public.wardrobe_shares FOR SELECT TO authenticated
  USING ((is_published = true AND listed = true) OR user_id = (SELECT auth.uid()));