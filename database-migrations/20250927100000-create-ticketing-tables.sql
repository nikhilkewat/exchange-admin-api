-- Create Ticketing Tables Migration
-- This migration script creates all necessary tables for the ticketing system

-- Create enum types
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'PENDING', 'RESOLVED', 'CLOSED');
CREATE TYPE "TicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
CREATE TYPE "TicketMessageType" AS ENUM ('USER', 'AGENT', 'INTERNAL_NOTE');

-- Create Tickets table
CREATE TABLE "Ticket" (
    "id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "uid" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "TicketPriority" NOT NULL DEFAULT 'MEDIUM',
    "assignedTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    
    CONSTRAINT "Ticket_pkey" PRIMARY KEY ("id")
);

-- Create TicketMessage table
CREATE TABLE "TicketMessage" (
    "id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "ticketId" TEXT NOT NULL,
    "messageType" "TicketMessageType" NOT NULL DEFAULT 'USER',
    "senderId" TEXT,
    "content" TEXT NOT NULL,
    "isInternal" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT "TicketMessage_pkey" PRIMARY KEY ("id")
);

-- Create TicketMacro table
CREATE TABLE "TicketMacro" (
    "id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "name" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT "TicketMacro_pkey" PRIMARY KEY ("id")
);

-- Create TicketAssignment table
CREATE TABLE "TicketAssignment" (
    "id" TEXT NOT NULL DEFAULT uuid_generate_v4(),
    "ticketId" TEXT NOT NULL,
    "assignedTo" TEXT,
    "assignedBy" TEXT,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reason" TEXT,
    
    CONSTRAINT "TicketAssignment_pkey" PRIMARY KEY ("id")
);

-- Add unique constraint for ticket UID
CREATE UNIQUE INDEX "Ticket_uid_key" ON "Ticket"("uid");

-- Add indexes for better query performance
CREATE INDEX "Ticket_userId_idx" ON "Ticket"("userId");
CREATE INDEX "Ticket_status_idx" ON "Ticket"("status");
CREATE INDEX "Ticket_priority_idx" ON "Ticket"("priority");
CREATE INDEX "Ticket_assignedTo_idx" ON "Ticket"("assignedTo");
CREATE INDEX "Ticket_createdAt_idx" ON "Ticket"("createdAt");

CREATE INDEX "TicketMessage_ticketId_idx" ON "TicketMessage"("ticketId");
CREATE INDEX "TicketMessage_messageType_idx" ON "TicketMessage"("messageType");
CREATE INDEX "TicketMessage_senderId_idx" ON "TicketMessage"("senderId");

CREATE INDEX "TicketMacro_isActive_idx" ON "TicketMacro"("isActive");
CREATE INDEX "TicketMacro_category_idx" ON "TicketMacro"("category");

CREATE INDEX "TicketAssignment_ticketId_idx" ON "TicketAssignment"("ticketId");

-- Add foreign key constraints
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_assignedTo_fkey" FOREIGN KEY ("assignedTo") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "TicketMessage" ADD CONSTRAINT "TicketMessage_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TicketMessage" ADD CONSTRAINT "TicketMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "TicketMacro" ADD CONSTRAINT "TicketMacro_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "TicketAssignment" ADD CONSTRAINT "TicketAssignment_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TicketAssignment" ADD CONSTRAINT "TicketAssignment_assignedTo_fkey" FOREIGN KEY ("assignedTo") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TicketAssignment" ADD CONSTRAINT "TicketAssignment_assignedBy_fkey" FOREIGN KEY ("assignedBy") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Insert sample data for common macros
INSERT INTO "TicketMacro" ("name", "content", "category", "isActive") VALUES
('Greeting', 'Hello, thank you for contacting our support team. How can I assist you today?', 'General', true),
('Closing', 'If you have any other questions, please don''t hesitate to reach out. Have a great day!', 'General', true),
('KYC Pending', 'Thank you for submitting your documents. Our compliance team is currently reviewing them and will get back to you within 24-48 hours.', 'KYC', true),
('Password Reset', 'To reset your password, please click on the "Forgot Password" link on the login page and follow the instructions.', 'Account', true);