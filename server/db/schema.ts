import {boolean, integer, jsonb, pgTable, text, timestamp, uniqueIndex} from 'drizzle-orm/pg-core'

export const workshops = pgTable('workshops', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    isDemo: boolean('is_demo').notNull().default(false),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
})

export const users = pgTable('users', {
    id: text('id').primaryKey(),
    email: text('email').notNull().unique(),
    name: text('name').notNull(),
    passwordHash: text('password_hash').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
})

export const memberships = pgTable('memberships', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    userId: text('user_id').notNull(),
    role: text('role').notNull(),
    canFinance: boolean('can_finance').notNull().default(false),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
}, table => [
    uniqueIndex('memberships_workshop_user').on(table.workshopId, table.userId),
])

export const sessions = pgTable('sessions', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull(),
    workshopId: text('workshop_id').notNull(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
})

export const clients = pgTable('clients', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    name: text('name').notNull(),
    phone: text('phone').notNull().default(''),
    note: text('note').notNull().default(''),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull(),
})

export const vehicles = pgTable('vehicles', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    clientId: text('client_id').notNull(),
    make: text('make').notNull().default(''),
    model: text('model').notNull().default(''),
    year: integer('year'),
    plate: text('plate').notNull().default(''),
    plateNorm: text('plate_norm').notNull().default(''),
    vin: text('vin').notNull().default(''),
    mileage: integer('mileage'),
    notes: text('notes').notNull().default(''),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull(),
})

export const jobs = pgTable('jobs', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    clientId: text('client_id').notNull(),
    vehicleId: text('vehicle_id'),
    assigneeId: text('assignee_id'),
    title: text('title').notNull(),
    status: text('status').notNull(),
    processKind: text('process_kind').notNull().default('universal'),
    stage: text('stage').notNull().default('intake'),
    amount: integer('amount').notNull().default(0),
    due: text('due').notNull(),
    materials: text('materials').notNull().default(''),
    estimate: jsonb('estimate'),
    costs: jsonb('costs'),
    version: integer('version').notNull().default(1),
    createdAt: text('created_at').notNull(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull(),
})

export const money = pgTable('money', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    label: text('label').notNull(),
    kind: text('kind').notNull(),
    amount: integer('amount').notNull(),
    at: text('at').notNull(),
    jobId: text('job_id'),
    clientId: text('client_id'),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
})

export const bookings = pgTable('bookings', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    jobId: text('job_id'),
    resourceKind: text('resource_kind').notNull(),
    resourceId: text('resource_id').notNull(),
    startsAt: timestamp('starts_at', {withTimezone: true}).notNull(),
    endsAt: timestamp('ends_at', {withTimezone: true}).notNull(),
    title: text('title').notNull().default(''),
})

export const auditLog = pgTable('audit_log', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    userId: text('user_id').notNull(),
    action: text('action').notNull(),
    entity: text('entity').notNull(),
    entityId: text('entity_id').notNull().default(''),
    at: timestamp('at', {withTimezone: true}).notNull(),
    payload: jsonb('payload'),
})

export const idempotencyKeys = pgTable('idempotency_keys', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    key: text('key').notNull(),
    entityId: text('entity_id').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull(),
}, table => [
    uniqueIndex('idempotency_workshop_key').on(table.workshopId, table.key),
])

export const shareLinks = pgTable('share_links', {
    id: text('id').primaryKey(),
    workshopId: text('workshop_id').notNull(),
    jobId: text('job_id').notNull(),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
    revoked: boolean('revoked').notNull().default(false),
})
