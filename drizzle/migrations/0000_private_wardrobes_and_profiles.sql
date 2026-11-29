CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 display_name text NOT NULL DEFAULT '',
 preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_owner ON public.profiles FOR ALL TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
CREATE TABLE public.wardrobes (
 user_id uuid PRIMARY KEY,
 contents jsonb NOT NULL DEFAULT '{}'::jsonb,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wardrobes TO authenticated;
GRANT ALL ON public.wardrobes TO service_role;
ALTER TABLE public.wardrobes ENABLE ROW LEVEL SECURITY;
CREATE POLICY wardrobes_owner ON public.wardrobes FOR ALL TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE FUNCTION public.create_profile_on_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.profiles (id, display_name) VALUES (NEW.id, coalesce(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'name', '')) ON CONFLICT (id) DO NOTHING;
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_profile_on_signup() FROM public, anon, authenticated;
CREATE TRIGGER wardrobe_profile_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_profile_on_signup();
INSERT INTO public.profiles (id, display_name) SELECT id, coalesce(raw_user_meta_data->>'display_name', raw_user_meta_data->>'name', '') FROM auth.users ON CONFLICT (id) DO NOTHING;
CREATE POLICY wardrobe_photo_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'wardrobe-private' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY wardrobe_photo_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'wardrobe-private' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY wardrobe_photo_update ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'wardrobe-private' AND (storage.foldername(name))[1] = (select auth.uid())::text) WITH CHECK (bucket_id = 'wardrobe-private' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY wardrobe_photo_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'wardrobe-private' AND (storage.foldername(name))[1] = (select auth.uid())::text);