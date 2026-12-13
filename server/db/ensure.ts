import {sql} from 'drizzle-orm'

const STATEMENTS = [
    `create table if not exists workshops (
        id text primary key,
        name text not null,
        is_demo boolean not null default false,
        created_at timestamptz not null
    )`,
    `create table if not exists users (
        id text primary key,
        email text not null unique,
        name text not null,
        password_hash text not null,
        created_at timestamptz not null
    )`,
    `create table if not exists memberships (
        id text primary key,
        workshop_id text not null,
        user_id text not null,
        role text not null,
        can_finance boolean not null default false,
        created_at timestamptz not null
    )`,
    `create unique index if not exists memberships_workshop_user on memberships (workshop_id, user_id)`,
    `create table if not exists sessions (
        id text primary key,
        user_id text not null,
        workshop_id text not null,
        expires_at timestamptz not null,
        created_at timestamptz not null
    )`,
    `create table if not exists clients (
        id text primary key,
        workshop_id text not null,
        name text not null,
        phone text not null default '',
        note text not null default '',
        updated_at timestamptz not null
    )`,
    `create table if not exists vehicles (
        id text primary key,
        workshop_id text not null,
        client_id text not null,
        make text not null default '',
        model text not null default '',
        year integer,
        plate text not null default '',
        plate_norm text not null default '',
        vin text not null default '',
        mileage integer,
        notes text not null default '',
        updated_at timestamptz not null
    )`,
    `create table if not exists jobs (
        id text primary key,
        workshop_id text not null,
        client_id text not null,
        vehicle_id text,
        assignee_id text,
        title text not null,
        status text not null,
        process_kind text not null default 'universal',
        stage text not null default 'intake',
        amount integer not null default 0,
        due text not null,
        materials text not null default '',
        estimate jsonb,
        costs jsonb,
        version integer not null default 1,
        created_at text not null,
        updated_at timestamptz not null
    )`,
    `create table if not exists money (
        id text primary key,
        workshop_id text not null,
        label text not null,
        kind text not null,
        amount integer not null,
        at text not null,
        job_id text,
        client_id text,
        created_at timestamptz not null
    )`,
    `create table if not exists bookings (
        id text primary key,
        workshop_id text not null,
        job_id text,
        resource_kind text not null,
        resource_id text not null,
        starts_at timestamptz not null,
        ends_at timestamptz not null,
        title text not null default ''
    )`,
    `create table if not exists audit_log (
        id text primary key,
        workshop_id text not null,
        user_id text not null,
        action text not null,
        entity text not null,
        entity_id text not null default '',
        at timestamptz not null,
        payload jsonb
    )`,
    `create table if not exists idempotency_keys (
        id text primary key,
        workshop_id text not null,
        key text not null,
        entity_id text not null,
        created_at timestamptz not null
    )`,
    `create unique index if not exists idempotency_workshop_key on idempotency_keys (workshop_id, key)`,
    `create table if not exists share_links (
        id text primary key,
        workshop_id text not null,
        job_id text not null,
        token text not null unique,
        expires_at timestamptz not null,
        revoked boolean not null default false
    )`,
]

export async function ensureSchema(db: {execute: (query: ReturnType<typeof sql.raw>) => Promise<unknown>}) {
    for (const statement of STATEMENTS) {
        await db.execute(sql.raw(statement))
    }
}
