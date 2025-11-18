-- Verification queries for Guest role implementation (Free Text Version)
-- Run these queries after the migration to verify everything is working correctly

-- 1. Check available roles in the Roles table (no enum constraint)
SELECT 
    role,
    COUNT(*) as role_count,
    MIN("createdAt") as first_created
FROM "Roles" 
WHERE "deletedAt" IS NULL
GROUP BY role
ORDER BY role;

-- 2. Verify specific roles exist in Roles table
SELECT 
    id,
    role,
    "createdAt",
    "updatedAt",
    "deletedAt"
FROM "Roles" 
WHERE role IN ('GUEST', 'USER', 'ADMIN', 'SUPPORT', 'MODERATOR', 'PREMIUM_USER')
ORDER BY role;

-- 3. Check trigger function exists
SELECT 
    routine_name,
    routine_type,
    routine_definition
FROM information_schema.routines 
WHERE routine_name = 'assign_guest_role_to_new_user';

-- 4. Check trigger exists
SELECT 
    trigger_name,
    event_manipulation,
    event_object_table,
    action_timing
FROM information_schema.triggers 
WHERE trigger_name = 'assign_guest_role_trigger';

-- 5. Count users with Guest role
SELECT COUNT(*) as users_with_guest_role
FROM "UserRoleMapping" urm
JOIN "Roles" r ON urm."roleId" = r.id
WHERE r.role = 'GUEST' 
AND urm."deletedAt" IS NULL;

-- 6. Count users without any roles (should be 0 after migration)
SELECT COUNT(*) as users_without_roles
FROM "Users" u
WHERE u.id NOT IN (
    SELECT DISTINCT urm."userId" 
    FROM "UserRoleMapping" urm 
    WHERE urm."deletedAt" IS NULL
);

-- 7. Show all users with their roles
SELECT 
    u.email,
    u."firstName",
    u."lastName",
    r.role,
    urm."createdAt" as role_assigned_at
FROM "Users" u
LEFT JOIN "UserRoleMapping" urm ON u.id = urm."userId" AND urm."deletedAt" IS NULL
LEFT JOIN "Roles" r ON urm."roleId" = r.id
ORDER BY u.email, r.role;

-- 8. Check indexes were created
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename IN ('Roles', 'UserRoleMapping')
AND indexname LIKE '%role%';

-- 9. Verify role distribution (all roles)
SELECT 
    r.role,
    COUNT(urm."userId") as user_count,
    ROUND(COUNT(urm."userId") * 100.0 / NULLIF(SUM(COUNT(urm."userId")) OVER(), 0), 2) as percentage
FROM "Roles" r
LEFT JOIN "UserRoleMapping" urm ON r.id = urm."roleId" AND urm."deletedAt" IS NULL
WHERE r."deletedAt" IS NULL
GROUP BY r.role
ORDER BY user_count DESC;

-- 10. Check for any custom roles (roles not in the standard set)
SELECT 
    role,
    "createdAt",
    'Custom Role' as role_type
FROM "Roles" 
WHERE role NOT IN ('GUEST', 'USER', 'ADMIN', 'SUPPORT', 'MODERATOR', 'PREMIUM_USER')
AND "deletedAt" IS NULL
ORDER BY "createdAt";

-- 11. Verify role constraints (should allow any text)
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns 
WHERE table_name = 'Roles' AND column_name = 'role';