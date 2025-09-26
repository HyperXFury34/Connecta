-- server/sql/001_init.sql
-- Core people & auth
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- What the member can see globally (role selector affects UI)
-- Allowed values: 'DEFAULT','REALTOR','GENERAL_CONTRACTOR','BUSINESS_OWNER'
CREATE TABLE IF NOT EXISTS user_settings (
  user_id   UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  ui_role   TEXT NOT NULL DEFAULT 'DEFAULT',
  -- a comma list of enabled roles for DEFAULT aggregation
  enabled_roles TEXT NOT NULL DEFAULT 'REALTOR,GENERAL_CONTRACTOR'
);

-- Login history (last 10 show in settings dialog)
CREATE TABLE IF NOT EXISTS login_history (
  id        BIGSERIAL PRIMARY KEY,
  user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ip        TEXT,
  ua        TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_resets (
  token      TEXT PRIMARY KEY,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  used_at    TIMESTAMPTZ
);

-- Contacts shared across roles (realtor, gc, business)
-- contact_type: 'REALTOR','GENERAL_CONTRACTOR','BUSINESS_OWNER'
-- funnel_stage: realtor: Conversation/Appointments/Client/Under Contract/Sold/Dormant
-- gc pipeline: Leads/Appointments/Proposal/Negotiation/Contract/Scheduling/Project/Inspection/Closeout/Followup
CREATE TABLE IF NOT EXISTS contacts (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  email          TEXT,
  phone          TEXT,
  preferred_comm TEXT, -- 'text','call','email'
  contact_type   TEXT NOT NULL DEFAULT 'REALTOR',
  -- Realtor-style
  price_range    TEXT,
  location       TEXT,
  beds_baths     TEXT,
  style          TEXT,
  timeline       TEXT, -- 0–3 months, etc.
  -- GC-style hints reused in same columns; see UI mapping
  -- Attribution
  channel        TEXT,
  campaign_id    TEXT,
  captured_at    DATE,
  -- Qualification
  role_hint      TEXT, -- Buyer/Seller/Investor/etc
  preapproval    TEXT,
  urgency_notes  TEXT,
  -- Engagement
  listings_viewed TEXT,
  last_contact    DATE,
  response_rate   TEXT,
  -- Funnel/Stage
  funnel_stage    TEXT,
  lead_date       DATE DEFAULT NOW(),
  -- Project association (optional, GC)
  project_name    TEXT,
  project_site    TEXT,
  -- Meta
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tags & mapping
CREATE TABLE IF NOT EXISTS tags (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  meaning   TEXT DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS tags_unique_name ON tags(owner_id, lower(name));

CREATE TABLE IF NOT EXISTS contact_tags (
  contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  tag_id     UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY(contact_id, tag_id)
);

-- Attachments (per contact)
CREATE TABLE IF NOT EXISTS attachments (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id  UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT DEFAULT '',
  kind        TEXT DEFAULT 'Other', -- Informational/Approval/Legal/Other
  url         TEXT NOT NULL,
  added_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Messages (threaded by contact)
CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id  UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  owner_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  direction   TEXT NOT NULL, -- 'out' | 'in'
  channel     TEXT NOT NULL, -- 'email','sms'
  subject     TEXT,
  body        TEXT NOT NULL,
  sent_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Calendar events (role-aware)
-- day has 3 slots concept handled in UI grouping; DB stores arbitrary events
CREATE TABLE IF NOT EXISTS calendar_events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date        DATE NOT NULL,
  title       TEXT NOT NULL,
  contact_id  UUID REFERENCES contacts(id) ON DELETE SET NULL,
  stage_hint  TEXT, -- optional: stage/status context
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Posted jobs (visible only for GC role per UI)
CREATE TABLE IF NOT EXISTS posted_jobs (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title     TEXT NOT NULL,
  address   TEXT,
  job_type  TEXT,
  due_date  DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
