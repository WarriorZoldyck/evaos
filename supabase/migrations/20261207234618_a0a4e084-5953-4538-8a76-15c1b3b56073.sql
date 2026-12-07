CREATE OR REPLACE FUNCTION public.protect_pluggy_provider_identifiers()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  is_trusted boolean := current_user IN ('postgres', 'service_role', 'supabase_admin')
    OR COALESCE(auth.jwt() ->> 'role', '') = 'service_role';
BEGIN
  IF TG_OP = 'INSERT' AND NOT is_trusted THEN
    RAISE EXCEPTION 'Integrações da Pluggy só podem ser criadas pela conexão bancária segura.';
  END IF;

  IF TG_OP = 'UPDATE'
    AND (NEW.pluggy_item_id IS DISTINCT FROM OLD.pluggy_item_id
      OR NEW.pluggy_account_id IS DISTINCT FROM OLD.pluggy_account_id)
    AND NOT is_trusted
  THEN
    RAISE EXCEPTION 'Identificadores da Pluggy só podem ser definidos pela conexão bancária segura.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_pluggy_provider_identifiers ON public.pluggy_integrations;
CREATE TRIGGER trg_protect_pluggy_provider_identifiers
BEFORE INSERT OR UPDATE ON public.pluggy_integrations
FOR EACH ROW
EXECUTE FUNCTION public.protect_pluggy_provider_identifiers();