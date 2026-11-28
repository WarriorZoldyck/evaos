CREATE OR REPLACE FUNCTION public.owns_clinic_user(_cid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.clinic_users WHERE id = _cid AND eva_user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.owns_clinic_user(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.owns_clinic_user(uuid) TO authenticated, service_role;

DO $$
DECLARE t text; p text;
BEGIN
  FOR t, p IN SELECT * FROM (VALUES
    ('clinic_appointments','Full access to own clinic appointments'),
    ('clinic_documents','Full access to own clinic documents'),
    ('clinic_evolutions','Full access to own clinic evolutions'),
    ('clinic_inventory','Full access to own clinic inventory'),
    ('clinic_odontograms','Full access to own clinic odontograms'),
    ('clinic_patients','Full access to own clinic patients'),
    ('clinic_transactions','Full access to own clinic transactions'),
    ('clinic_treatment_plans','Full access to own clinic treatment plans')) v(a,b)
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.owns_clinic_user(clinic_user_id)) WITH CHECK (public.owns_clinic_user(clinic_user_id))', p, t);
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Allow public select on clinic_users" ON public.clinic_users;
DROP POLICY IF EXISTS "Allow insert on clinic_users" ON public.clinic_users;
DROP POLICY IF EXISTS "Allow update on clinic_users" ON public.clinic_users;
CREATE POLICY "Owners read own clinic user" ON public.clinic_users FOR SELECT TO authenticated USING (eva_user_id = auth.uid());
CREATE POLICY "Owners insert own clinic user" ON public.clinic_users FOR INSERT TO authenticated WITH CHECK (eva_user_id = auth.uid());
CREATE POLICY "Owners update own clinic user" ON public.clinic_users FOR UPDATE TO authenticated USING (eva_user_id = auth.uid()) WITH CHECK (eva_user_id = auth.uid());
REVOKE SELECT (password_hash) ON public.clinic_users FROM anon, authenticated;