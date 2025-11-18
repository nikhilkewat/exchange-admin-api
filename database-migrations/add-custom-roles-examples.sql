-- Examples of adding custom roles dynamically
-- These queries show how to add custom roles without schema changes

-- Example 1: Add VIP Trader role
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'VIP_TRADER',
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;

-- Example 2: Add Compliance Officer role
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'COMPLIANCE_OFFICER',
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;

-- Example 3: Add Beta Tester role
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'BETA_TESTER',
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;

-- Example 4: Add Regional Manager role
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'REGIONAL_MANAGER',
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;

-- Example 5: Assign custom role to a user
-- Replace 'user-uuid-here' with actual user ID and 'role-uuid-here' with role ID
/*
INSERT INTO "UserRoleMapping" ("id", "userId", "roleId", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'user-uuid-here',
    (SELECT id FROM "Roles" WHERE role = 'VIP_TRADER' LIMIT 1),
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;
*/

-- Example 6: Query to assign role by email
-- Uncomment and modify as needed
/*
INSERT INTO "UserRoleMapping" ("id", "userId", "roleId", "createdAt", "updatedAt", "deletedAt")
SELECT 
    uuid_generate_v4(),
    u.id,
    r.id,
    CURRENT_TIMESTAMP,
    NULL,
    NULL
FROM "Users" u
CROSS JOIN "Roles" r
WHERE u.email = 'user@example.com'
AND r.role = 'VIP_TRADER'
AND NOT EXISTS (
    SELECT 1 FROM "UserRoleMapping" urm 
    WHERE urm."userId" = u.id 
    AND urm."roleId" = r.id 
    AND urm."deletedAt" IS NULL
);
*/

-- Example 7: Bulk assign role to multiple users
-- Uncomment and modify as needed
/*
INSERT INTO "UserRoleMapping" ("id", "userId", "roleId", "createdAt", "updatedAt", "deletedAt")
SELECT 
    uuid_generate_v4(),
    u.id,
    r.id,
    CURRENT_TIMESTAMP,
    NULL,
    NULL
FROM "Users" u
CROSS JOIN "Roles" r
WHERE u.email IN ('user1@example.com', 'user2@example.com', 'user3@example.com')
AND r.role = 'BETA_TESTER'
AND NOT EXISTS (
    SELECT 1 FROM "UserRoleMapping" urm 
    WHERE urm."userId" = u.id 
    AND urm."roleId" = r.id 
    AND urm."deletedAt" IS NULL
);
*/

-- View all custom roles (roles not in the standard set)
SELECT 
    role,
    "createdAt",
    COUNT(urm."userId") as user_count
FROM "Roles" r
LEFT JOIN "UserRoleMapping" urm ON r.id = urm."roleId" AND urm."deletedAt" IS NULL
WHERE r.role NOT IN ('GUEST', 'USER', 'ADMIN', 'SUPPORT', 'MODERATOR', 'PREMIUM_USER')
AND r."deletedAt" IS NULL
GROUP BY r.role, r."createdAt"
ORDER BY r."createdAt" DESC;