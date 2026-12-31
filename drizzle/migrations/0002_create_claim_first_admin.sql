CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_user_id uuid;
  v_email text;
  v_email_confirmed boolean;
BEGIN
  v_user_id := auth.uid();

  IF v_user_id IS NULL THEN
    RETURN 'not_authenticated';
  END IF;

  SELECT
    u.email,
    u.email_confirmed_at IS NOT NULL
  INTO v_email, v_email_confirmed
  FROM auth.users u
  WHERE u.id = v_user_id;

  IF NOT FOUND THEN
    RETURN 'not_authenticated';
  END IF;

  IF NOT v_email_confirmed THEN
    RETURN 'email_not_confirmed';
  END IF;

  IF v_email IS NULL
     OR lower(v_email) <> lower('juvenalcontancionandza@gmail.com') THEN
    RETURN 'not_eligible';
  END IF;

  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = v_user_id
      AND role = 'admin'::public.app_role
  ) THEN
    RETURN 'already_admin';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE role = 'admin'::public.app_role
  ) THEN
    RETURN 'admin_already_exists';
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_user_id, 'admin'::public.app_role);

  RETURN 'claimed';
END;
$function$;

REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;