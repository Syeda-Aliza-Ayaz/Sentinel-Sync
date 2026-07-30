-- schema.sql
-- Run once against a fresh Postgres database to create the Ibasho tables.

-- Enable UUID generation if you want UUID primary keys instead of plain integers.
-- (Optional — SERIAL/int ids are simpler for a first pass, uncomment if you want UUIDs)
-- CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    user_id       SERIAL PRIMARY KEY,              -- auto-incrementing integer id
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,     -- UNIQUE so two users can't register the same email
    password_hash TEXT NOT NULL,                    -- NEVER store plain passwords — this column holds a bcrypt/argon2 hash
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE services (
    item_id         SERIAL PRIMARY KEY,
    service_name    VARCHAR(150) NOT NULL,          -- e.g. "Central Lab", "Campus Café"
    status          VARCHAR(20) NOT NULL DEFAULT 'Available'
                    CHECK (status IN ('Available', 'Low Stock', 'Maintenance')),
                    -- CHECK constraint = the database itself rejects any status
                    -- outside these 3 values, so bad data can never get in,
                    -- even if a future bug in the backend forgets to validate it.
    last_updated_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
                    -- Foreign key: links a service row to whichever user last touched it.
                    -- ON DELETE SET NULL = if that user account is deleted later,
                    -- don't delete the service row too — just clear the reference.
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Phase 3 addition — content_service's other resource. Independent of `services`
-- (equipment); notices are campus-wide announcements posted by any authenticated user.
CREATE TABLE notices (
    notice_id     SERIAL PRIMARY KEY,
    title         VARCHAR(200) NOT NULL,
    body          TEXT NOT NULL,
    posted_by     INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
