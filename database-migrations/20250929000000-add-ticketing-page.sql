-- Add ticketing page to pagemaster table
-- This migration adds the required page entry for the ticketing system permissions

INSERT INTO "pagemaster" ("id", "pagename", "parentid", "createdat")
VALUES (
    'ticketing-page-uuid',  -- Replace with actual UUID in production
    'ticketing',
    NULL,
    CURRENT_TIMESTAMP
) ON CONFLICT ("pagename") DO NOTHING;

-- Sample permission assignments for common roles
-- These are examples and should be adjusted based on your specific requirements

-- ADMIN role gets full access to ticketing
INSERT INTO "roletransaction" ("id", "roleid", "pageid", "canview", "canadd", "canupdate", "candelete", "isactive", "isdelete", "createdat")
SELECT 
    uuid_generate_v4(),
    r."id",
    p."id",
    true,
    true,
    true,
    true,
    true,
    false,
    CURRENT_TIMESTAMP
FROM "Roles" r
CROSS JOIN "pagemaster" p
WHERE r."role" = 'ADMIN'
AND p."pagename" = 'ticketing'
AND NOT EXISTS (
    SELECT 1 FROM "roletransaction" rt 
    WHERE rt."roleid" = r."id" 
    AND rt."pageid" = p."id"
    AND rt."isdelete" = false
);

-- SUPPORT_AGENT role gets view, add, and update access to ticketing
INSERT INTO "roletransaction" ("id", "roleid", "pageid", "canview", "canadd", "canupdate", "candelete", "isactive", "isdelete", "createdat")
SELECT 
    uuid_generate_v4(),
    r."id",
    p."id",
    true,
    true,
    true,
    false,
    true,
    false,
    CURRENT_TIMESTAMP
FROM "Roles" r
CROSS JOIN "pagemaster" p
WHERE r."role" = 'SUPPORT_AGENT'
AND p."pagename" = 'ticketing'
AND NOT EXISTS (
    SELECT 1 FROM "roletransaction" rt 
    WHERE rt."roleid" = r."id" 
    AND rt."pageid" = p."id"
    AND rt."isdelete" = false
);

-- Verify the page was created
SELECT "id", "pagename", "parentid", "createdat" 
FROM "pagemaster" 
WHERE "pagename" = 'ticketing';

-- Verify permissions were assigned
SELECT 
    r."role" as role_name,
    p."pagename" as page_name,
    rt."canview",
    rt."canadd", 
    rt."canupdate",
    rt."candelete"
FROM "roletransaction" rt
JOIN "Roles" r ON rt."roleid" = r."id"
JOIN "pagemaster" p ON rt."pageid" = p."id"
WHERE p."pagename" = 'ticketing'
AND rt."isdelete" = false
AND rt."isactive" = true
ORDER BY r."role";