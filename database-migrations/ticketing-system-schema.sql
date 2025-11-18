-- Ticketing System Database Schema

-- Create enum types for ticket status and priority
CREATE TYPE ticket_status AS ENUM ('Open', 'Pending', 'Resolved', 'Closed');
CREATE TYPE ticket_priority AS ENUM ('Low', 'Medium', 'High');
CREATE TYPE ticket_message_type AS ENUM ('User', 'Agent', 'InternalNote');

-- Tickets table - main table for storing ticket information
CREATE TABLE tickets (
    id SERIAL PRIMARY KEY,
    uid VARCHAR(255) NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    subject VARCHAR(255) NOT NULL,
    status ticket_status NOT NULL DEFAULT 'Open',
    priority ticket_priority NOT NULL DEFAULT 'Medium',
    assigned_to INTEGER REFERENCES "User"(id) ON DELETE SET NULL, -- Reference to admin/support agent
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL
);

-- Ticket messages table - stores the conversation thread
CREATE TABLE ticket_messages (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    message_type ticket_message_type NOT NULL DEFAULT 'User',
    sender_id INTEGER REFERENCES "User"(id) ON DELETE SET NULL, -- User or Agent who sent the message
    content TEXT NOT NULL,
    is_internal BOOLEAN NOT NULL DEFAULT FALSE, -- For internal notes visible only to admins
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ticket properties table - stores additional properties that can be customized
CREATE TABLE ticket_properties (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    property_name VARCHAR(100) NOT NULL,
    property_value TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(ticket_id, property_name)
);

-- Macros/Canned responses table
CREATE TABLE ticket_macros (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100),
    created_by INTEGER REFERENCES "User"(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ticket assignments history table - track assignment changes
CREATE TABLE ticket_assignments (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    assigned_from INTEGER REFERENCES "User"(id) ON DELETE SET NULL,
    assigned_to INTEGER REFERENCES "User"(id) ON DELETE SET NULL,
    assigned_by INTEGER REFERENCES "User"(id) ON DELETE SET NULL,
    reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_assigned_to ON tickets(assigned_to);
CREATE INDEX idx_tickets_created_at ON tickets(created_at);
CREATE INDEX idx_ticket_messages_ticket_id ON ticket_messages(ticket_id);
CREATE INDEX idx_ticket_messages_type ON ticket_messages(message_type);
CREATE INDEX idx_ticket_messages_sender ON ticket_messages(sender_id);
CREATE INDEX idx_ticket_macros_category ON ticket_macros(category);
CREATE INDEX idx_ticket_assignments_ticket_id ON ticket_assignments(ticket_id);

-- Sample data for common macros
INSERT INTO ticket_macros (name, content, category, is_active) VALUES
('greeting', 'Hello, thank you for contacting our support team. How can I assist you today?', 'General', TRUE),
('closing', 'If you have any other questions, please don''t hesitate to reach out. Have a great day!', 'General', TRUE),
('kyc_pending', 'Thank you for submitting your documents. Our compliance team is currently reviewing them and will get back to you within 24-48 hours.', 'KYC', TRUE),
('password_reset', 'To reset your password, please click on the "Forgot Password" link on the login page and follow the instructions.', 'Account', TRUE);

-- Sample ticket statuses for reference
-- Open: New ticket that needs to be addressed
-- Pending: Awaiting response from user or third party
-- Resolved: Issue has been addressed but waiting for confirmation
-- Closed: Ticket is completed and closed