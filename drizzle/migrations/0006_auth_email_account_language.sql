CREATE OR REPLACE FUNCTION public.auth_email_language(_email text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
  SELECT s.language
  FROM auth.users u
  JOIN public.settings s ON s.user_id = u.id
  WHERE lower(u.email) = lower(_email)
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.auth_email_language(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auth_email_language(text) TO service_role;