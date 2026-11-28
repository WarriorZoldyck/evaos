ALTER FUNCTION public.owns_clinic_user(uuid) SECURITY INVOKER;
ALTER POLICY "Owners read own clinic user" ON public.clinic_users USING (eva_user_id = (select auth.uid()));
ALTER POLICY "Owners insert own clinic user" ON public.clinic_users WITH CHECK (eva_user_id = (select auth.uid()));
ALTER POLICY "Owners update own clinic user" ON public.clinic_users USING (eva_user_id = (select auth.uid())) WITH CHECK (eva_user_id = (select auth.uid()));