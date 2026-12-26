-- ============================================================
--  Sanjeevani Blood Bank Management System
--  PostgreSQL Schema
--  Run this ONCE to create the database before starting the app
-- ============================================================

-- Create the database (run as superuser / postgres role)
CREATE DATABASE sanjeevani;

-- Connect to it:  \c sanjeevani

-- NestJS + TypeORM with synchronize:true will auto-create
-- all tables below. This file is provided for reference /
-- manual setup / production migrations.

-- ─────────────────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  email       VARCHAR(255) UNIQUE NOT NULL,
  password    VARCHAR(255) NOT NULL,          -- bcrypt hash
  name        VARCHAR(255) NOT NULL,
  role        VARCHAR(20)  NOT NULL DEFAULT 'Staff',  -- Admin | Staff | Doctor
  dept        VARCHAR(255),
  "isActive"  BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- DONORS
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS donors (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  blood          VARCHAR(5)   NOT NULL,        -- A+, B-, O+, etc.
  age            INTEGER      NOT NULL,
  gender         VARCHAR(10),
  phone          VARCHAR(15),
  email          VARCHAR(255),
  city           VARCHAR(100),
  weight         FLOAT,
  "lastDonation" VARCHAR(20),                  -- ISO date string YYYY-MM-DD
  donations      INTEGER NOT NULL DEFAULT 0,
  eligible       BOOLEAN NOT NULL DEFAULT TRUE,
  notes          TEXT,
  "createdAt"    TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt"    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- BLOOD REQUESTS
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS blood_requests (
  id          SERIAL PRIMARY KEY,
  patient     VARCHAR(255) NOT NULL,
  hospital    VARCHAR(255) NOT NULL,
  blood       VARCHAR(5)   NOT NULL,
  units       INTEGER      NOT NULL,
  urgency     VARCHAR(10)  NOT NULL DEFAULT 'normal',   -- normal | urgent | critical
  status      VARCHAR(12)  NOT NULL DEFAULT 'pending',  -- pending | fulfilled | cancelled
  date        VARCHAR(20),
  doctor      VARCHAR(255),
  notes       TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- INVENTORY
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory (
  id            SERIAL PRIMARY KEY,
  "bloodType"   VARCHAR(5) UNIQUE NOT NULL,
  units         INTEGER NOT NULL DEFAULT 0,
  "maxCapacity" INTEGER NOT NULL DEFAULT 0,
  "updatedAt"   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Seed inventory with all 8 blood types
INSERT INTO inventory ("bloodType", units, "maxCapacity") VALUES
  ('A+',  42,  80),
  ('A-',   8,  50),
  ('B+',  35,  70),
  ('B-',   5,  45),
  ('AB+', 18,  40),
  ('AB-',  4,  30),
  ('O+',  58,  90),
  ('O-',  12,  60)
ON CONFLICT ("bloodType") DO NOTHING;

-- ─────────────────────────────────────────────────────────
-- DONATION CAMPS
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS camps (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  venue       VARCHAR(255) NOT NULL,
  date        VARCHAR(20)  NOT NULL,
  time        VARCHAR(50),
  organizer   VARCHAR(255),
  capacity    INTEGER NOT NULL DEFAULT 0,
  registered  INTEGER NOT NULL DEFAULT 0,
  collected   INTEGER NOT NULL DEFAULT 0,
  status      VARCHAR(12) NOT NULL DEFAULT 'upcoming',  -- upcoming | active | completed | cancelled
  contact     VARCHAR(20),
  notes       TEXT,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- ACTIVITY LOG
-- ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity (
  id          SERIAL PRIMARY KEY,
  type        VARCHAR(5)   NOT NULL,    -- r | g | b | o (colour coding)
  icon        VARCHAR(10)  NOT NULL,
  text        VARCHAR(500) NOT NULL,
  sub         VARCHAR(500),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─────────────────────────────────────────────────────────
-- USEFUL VIEWS
-- ─────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW inventory_status AS
  SELECT
    "bloodType",
    units,
    "maxCapacity",
    ROUND((units::NUMERIC / "maxCapacity") * 100, 1) AS pct,
    CASE
      WHEN (units::NUMERIC / "maxCapacity") * 100 < 20 THEN 'critical'
      WHEN (units::NUMERIC / "maxCapacity") * 100 < 50 THEN 'low'
      ELSE 'ok'
    END AS level
  FROM inventory;

-- ─────────────────────────────────────────────────────────
-- INDEXES FOR PERFORMANCE
-- ─────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_donors_blood    ON donors(blood);
CREATE INDEX IF NOT EXISTS idx_donors_eligible ON donors(eligible);
CREATE INDEX IF NOT EXISTS idx_req_status      ON blood_requests(status);
CREATE INDEX IF NOT EXISTS idx_req_urgency     ON blood_requests(urgency);
CREATE INDEX IF NOT EXISTS idx_req_blood       ON blood_requests(blood);
CREATE INDEX IF NOT EXISTS idx_camps_status    ON camps(status);
CREATE INDEX IF NOT EXISTS idx_activity_time   ON activity("createdAt" DESC);
