-- Since we're using Prisma, we'll need to update the schema.prisma file instead of creating raw SQL
-- This file documents the changes we need to make to the Prisma schema

/*
Add the following models to schema.prisma:

model Ticket {
  id          String         @id @default(dbgenerated("uuid_generate_v4()"))
  uid         String         @unique
  userId      String
  subject     String
  status      TicketStatus   @default(OPEN)
  priority    TicketPriority @default(MEDIUM)
  assignedTo  String?
  createdAt   DateTime       @default(now())
  updatedAt   DateTime       @default(now())
  resolvedAt  DateTime?
  user        Users          @relation(fields: [userId], references: [id])
  assignedAgent Users?       @relation("TicketAssignedAgent", fields: [assignedTo], references: [id])
  messages    TicketMessage[]
  assignments TicketAssignment[]
  @@index([userId])
  @@index([status])
  @@index([priority])
  @@index([assignedTo])
  @@index([createdAt])
}

model TicketMessage {
  id          String          @id @default(dbgenerated("uuid_generate_v4()"))
  ticketId    String
  messageType TicketMessageType @default(USER)
  senderId    String?
  content     String
  isInternal  Boolean         @default(false)
  createdAt   DateTime        @default(now())
  ticket      Ticket          @relation(fields: [ticketId], references: [id])
  sender      Users?          @relation(fields: [senderId], references: [id])
  @@index([ticketId])
  @@index([messageType])
  @@index([senderId])
}

model TicketMacro {
  id        String    @id @default(dbgenerated("uuid_generate_v4()"))
  name      String
  content   String
  category  String?
  isActive  Boolean   @default(true)
  createdBy String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @default(now())
  creator   Users?    @relation("TicketMacroCreator", fields: [createdBy], references: [id])
  @@index([isActive])
  @@index([category])
}

model TicketAssignment {
  id          String   @id @default(dbgenerated("uuid_generate_v4()"))
  ticketId    String
  assignedTo  String?
  assignedBy  String?
  assignedAt  DateTime @default(now())
  reason      String?
  ticket      Ticket   @relation(fields: [ticketId], references: [id])
  assignee    Users?   @relation("TicketAssignmentAssignee", fields: [assignedTo], references: [id])
  assigner    Users?   @relation("TicketAssignmentAssigner", fields: [assignedBy], references: [id])
  @@index([ticketId])
}

enum TicketStatus {
  OPEN
  PENDING
  RESOLVED
  CLOSED
}

enum TicketPriority {
  LOW
  MEDIUM
  HIGH
}

enum TicketMessageType {
  USER
  AGENT
  INTERNAL_NOTE
}
*/