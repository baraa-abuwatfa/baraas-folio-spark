ALTER POLICY "Users read own roles" ON public.user_roles USING (user_id=(SELECT auth.uid()));
ALTER POLICY "Admins insert content" ON public.content_items WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
ALTER POLICY "Admins update content" ON public.content_items USING ((SELECT public.has_role((SELECT auth.uid()),'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
ALTER POLICY "Admins delete content" ON public.content_items USING ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE INDEX IF NOT EXISTS user_roles_user_id_role_idx ON public.user_roles(user_id,role);