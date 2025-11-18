-- Add Guest role support to the database
-- This migration creates a default Guest role for new users using free text
-- The role field is already a VARCHAR, so no enum changes needed

-- Step 1: Insert a Guest role in the Roles table
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES (
    uuid_generate_v4(),
    'GUEST',
    CURRENT_TIMESTAMP,
    NULL,
    NULL
) ON CONFLICT DO NOTHING;

-- Step 2: Create a function to automatically assign Guest role to new users
CREATE OR REPLACE FUNCTION assign_guest_role_to_new_user()
RETURNS TRIGGER AS $$
DECLARE
    guest_role_id TEXT;
BEGIN
    -- Get the Guest role ID
    SELECT id INTO guest_role_id FROM "Roles" WHERE role = 'GUEST' LIMIT 1;
    
    -- If Guest role exists, assign it to the new user
    IF guest_role_id IS NOT NULL THEN
        INSERT INTO "UserRoleMapping" ("id", "userId", "roleId", "createdAt", "updatedAt", "deletedAt")
        VALUES (
            uuid_generate_v4(),
            NEW.id,
            guest_role_id,
            CURRENT_TIMESTAMP,
            NULL,
            NULL
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Step 3: Create trigger to automatically assign Guest role on user creation
DROP TRIGGER IF EXISTS assign_guest_role_trigger ON "Users";
CREATE TRIGGER assign_guest_role_trigger
    AFTER INSERT ON "Users"
    FOR EACH ROW
    EXECUTE FUNCTION assign_guest_role_to_new_user();

-- Step 4: Assign Guest role to existing users who don't have any roles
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
WHERE r.role = 'GUEST'
AND u.id NOT IN (
    SELECT DISTINCT urm."userId" 
    FROM "UserRoleMapping" urm 
    WHERE urm."deletedAt" IS NULL
)
ON CONFLICT DO NOTHING;

-- Step 5: Create additional common roles (optional)
-- You can add more roles as needed
INSERT INTO "Roles" ("id", "role", "createdAt", "updatedAt", "deletedAt")
VALUES 
    (uuid_generate_v4(), 'USER', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'ADMIN', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'SUPPORT', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'MODERATOR', CURRENT_TIMESTAMP, NULL, NULL),
    (uuid_generate_v4(), 'PREMIUM_USER', CURRENT_TIMESTAMP, NULL, NULL)
ON CONFLICT DO NOTHING;

-- Step 6: Create indexes for better performance on role queries
CREATE INDEX IF NOT EXISTS "Roles_role_idx" ON "Roles"("role") WHERE "deletedAt" IS NULL;
CREATE INDEX IF NOT EXISTS "UserRoleMapping_userId_roleId_idx" ON "UserRoleMapping"("userId", "roleId") WHERE "deletedAt" IS NULL;

-- Add comments for documentation
COMMENT ON FUNCTION assign_guest_role_to_new_user() IS 'Automatically assigns Guest role to newly created users';
COMMENT ON TRIGGER assign_guest_role_trigger ON "Users" IS 'Trigger to assign default Guest role to new users';
COMMENT ON COLUMN "Roles"."role" IS 'Role name as free text - can be any string value (e.g., GUEST, USER, ADMIN, CUSTOM_ROLE_NAME)';