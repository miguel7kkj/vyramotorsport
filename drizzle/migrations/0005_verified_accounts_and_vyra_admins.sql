ALTER TABLE public.profiles ADD COLUMN is_verified boolean NOT NULL DEFAULT false;

UPDATE public.profiles
SET is_verified = true
WHERE lower(username) IN ('vyra', 'dnc');

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM public.profiles
WHERE lower(username) IN ('vyra', 'dnc')
ON CONFLICT (user_id, role) DO NOTHING;