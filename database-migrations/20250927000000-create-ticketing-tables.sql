-- Create Ticketing Tables Migration
-- This migration script creates all necessary tables for the ticketing system

-- Create Tickets table
CREATE TABLE IF NOT EXISTS "tickets" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "user_id" UUID,
    "subject" VARCHAR(255),
    "status" VARCHAR(50) DEFAULT 'Open',
    "priority" VARCHAR(50) DEFAULT 'Medium',
    "assigned_to" UUID,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    "updated_at" TIMESTAMPTZ,
    "resolved_at" TIMESTAMPTZ,
    CONSTRAINT "tickets_users_fk" FOREIGN KEY ("user_id") REFERENCES "Users"("id")
);

-- Create Ticket Message table
CREATE TABLE IF NOT EXISTS "ticket_message" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ticket_id" UUID,
    "message_by" VARCHAR(50) DEFAULT 'User',
    "sender_id" UUID,
    "message" TEXT,
    "is_internal" BOOLEAN DEFAULT FALSE,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT "ticket_message_tickets_fk" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id")
);

-- Create Ticket Assignments table
CREATE TABLE IF NOT EXISTS "ticket_assignments" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ticket_id" UUID,
    "assigned_from" UUID,
    "assigned_to" UUID,
    "assigned_by" UUID,
    "reason" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT "ticket_assignments_tickets_fk" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id")
);

-- Create Ticket Attachments table
CREATE TABLE IF NOT EXISTS "ticket_attachements" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "ticket_id" UUID,
    "attachement_url" TEXT,
    "created_at" TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT "ticket_attachements_tickets_fk" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id")
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "tickets_user_id_idx" ON "tickets"("user_id");
CREATE INDEX IF NOT EXISTS "tickets_status_idx" ON "tickets"("status");
CREATE INDEX IF NOT EXISTS "tickets_priority_idx" ON "tickets"("priority");
CREATE INDEX IF NOT EXISTS "tickets_assigned_to_idx" ON "tickets"("assigned_to");
CREATE INDEX IF NOT EXISTS "tickets_created_at_idx" ON "tickets"("created_at");

CREATE INDEX IF NOT EXISTS "ticket_message_ticket_id_idx" ON "ticket_message"("ticket_id");
CREATE INDEX IF NOT EXISTS "ticket_message_message_by_idx" ON "ticket_message"("message_by");
CREATE INDEX IF NOT EXISTS "ticket_message_sender_id_idx" ON "ticket_message"("sender_id");
CREATE INDEX IF NOT EXISTS "ticket_message_created_at_idx" ON "ticket_message"("created_at");

CREATE INDEX IF NOT EXISTS "ticket_assignments_ticket_id_idx" ON "ticket_assignments"("ticket_id");
CREATE INDEX IF NOT EXISTS "ticket_assignments_assigned_to_idx" ON "ticket_assignments"("assigned_to");
CREATE INDEX IF NOT EXISTS "ticket_assignments_created_at_idx" ON "ticket_assignments"("created_at");

CREATE INDEX IF NOT EXISTS "ticket_attachements_ticket_id_idx" ON "ticket_attachements"("ticket_id");

-- Insert sample data for testing
INSERT INTO "tickets" ("user_id", "subject", "status", "priority") 
VALUES ('00000000-0000-0000-0000-000000000000', 'Sample Ticket', 'Open', 'Medium')
ON CONFLICT DO NOTHING;