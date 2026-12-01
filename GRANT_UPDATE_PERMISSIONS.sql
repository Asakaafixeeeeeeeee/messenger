-- Grant UPDATE permission on users table to authenticated role
GRANT UPDATE ON public.users TO authenticated;

-- Also verify that SELECT, INSERT, DELETE are granted
GRANT SELECT ON public.users TO authenticated;
GRANT INSERT ON public.users TO authenticated;
GRANT DELETE ON public.users TO authenticated;

-- Check current privileges
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants
WHERE table_name='users' AND table_schema='public'
ORDER BY grantee, privilege_type;
