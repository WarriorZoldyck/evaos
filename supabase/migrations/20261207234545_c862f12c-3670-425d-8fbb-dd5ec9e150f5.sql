CREATE OR REPLACE FUNCTION public.hub_member_role(_member_uid uuid, _owner_uid uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.workspace_members
  WHERE member_user_id = _member_uid
    AND owner_id = _owner_uid
    AND status = 'active'
    AND auth.uid() = _member_uid
  LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.hub_member_role(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hub_member_role(uuid, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.protect_pluggy_provider_identifiers()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
    AND (NEW.pluggy_item_id IS DISTINCT FROM OLD.pluggy_item_id
      OR NEW.pluggy_account_id IS DISTINCT FROM OLD.pluggy_account_id)
    AND current_user NOT IN ('postgres', 'service_role', 'supabase_admin')
    AND COALESCE(auth.jwt() ->> 'role', '') <> 'service_role'
  THEN
    RAISE EXCEPTION 'Identificadores da Pluggy só podem ser definidos pela conexão bancária segura.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_pluggy_provider_identifiers ON public.pluggy_integrations;
CREATE TRIGGER trg_protect_pluggy_provider_identifiers
BEFORE UPDATE ON public.pluggy_integrations
FOR EACH ROW
EXECUTE FUNCTION public.protect_pluggy_provider_identifiers();