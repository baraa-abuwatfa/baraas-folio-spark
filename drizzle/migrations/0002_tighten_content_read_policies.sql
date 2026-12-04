DROP POLICY "Anyone reads published content" ON public.content_items;
CREATE POLICY "Visitors read published content" ON public.content_items FOR SELECT TO anon USING (published);
CREATE POLICY "Signed-in read published or admin all" ON public.content_items FOR SELECT TO authenticated USING (published OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;