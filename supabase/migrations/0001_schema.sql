-- ============================================================================
-- Rotaract Club of Colombo Citadel — Core PostgreSQL Schema (Supabase Ready)
-- Includes all fixes from approved Implementation Plan:
--   * Enums for roles, avenues, stages, statuses, check-in methods
--   * MEMBERSHIP_DIRECTOR and SAA roles
--   * board_terms table for annual RI year handovers & Past Leadership archive
--   * Partial unique indexes & CHECK constraints on event_attendance
--   * citation_events (M:N) & citation_evidence tables
--   * partner_inquiries, site_settings, rsvps, notification_log, audit_log
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE member_role AS ENUM (
  'MEMBER',
  'SAA',
  'DIRECTOR',
  'MEMBERSHIP_DIRECTOR',
  'SECRETARY',
  'TREASURER',
  'VP',
  'PRESIDENT',
  'SUPER_ADMIN'
);

CREATE TYPE member_status AS ENUM ('ACTIVE', 'INACTIVE', 'ALUMNI');

CREATE TYPE club_avenue AS ENUM (
  'Community Service',
  'Professional Development',
  'Club Service',
  'International Service',
  'Public Relations',
  'Sports & Recreation'
);

CREATE TYPE application_stage AS ENUM (
  'APPLIED',
  'INTERVIEW_SCHEDULED',
  'ORIENTATION',
  'APPROVED',
  'REJECTED'
);

CREATE TYPE event_type_enum AS ENUM (
  'GENERAL_MEETING',
  'PROJECT',
  'FELLOWSHIP',
  'DISTRICT_EVENT'
);

CREATE TYPE checkin_method_enum AS ENUM (
  'QR_MEMBER_PASS',
  'QR_EVENT_SCAN',
  'MANUAL_ADMIN'
);

CREATE TYPE citation_status AS ENUM (
  'NOT_STARTED',
  'IN_PROGRESS',
  'EVIDENCE_UPLOADED',
  'SUBMITTED',
  'VERIFIED'
);

-- 1. Site Settings & Data Retention Policy
CREATE TABLE site_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  club_name VARCHAR(150) NOT NULL DEFAULT 'Rotaract Club of Colombo Citadel',
  district_code VARCHAR(30) NOT NULL DEFAULT 'RI District 3220',
  sponsor_club VARCHAR(150) NOT NULL DEFAULT 'Rotary Club of Colombo Citadel',
  charter_date DATE NOT NULL DEFAULT '2016-09-15',
  ri_year VARCHAR(15) NOT NULL DEFAULT '2026-27',
  ri_theme VARCHAR(150) NOT NULL DEFAULT 'Unite for Good',
  hero_subtitle TEXT NOT NULL DEFAULT 'Developing young leaders, driving sustainable community impact, and fostering global fellowship across Sri Lanka and beyond.',
  president_email VARCHAR(150) NOT NULL DEFAULT 'president@rotaractcitadel.org',
  secretary_email VARCHAR(150) NOT NULL DEFAULT 'secretary@rotaractcitadel.org',
  membership_email VARCHAR(150) NOT NULL DEFAULT 'membership@rotaractcitadel.org',
  rejected_retention_months INT NOT NULL DEFAULT 12 CHECK (rejected_retention_months BETWEEN 1 AND 36),
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Club Members & Executive Board
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE,
  ri_id VARCHAR(50) UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(30),
  role member_role NOT NULL DEFAULT 'MEMBER',
  avenue club_avenue,
  qr_token UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  status member_status NOT NULL DEFAULT 'ACTIVE',
  bio TEXT,
  avatar_url TEXT,
  joined_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Annual Board Terms & Past Leadership Archive
CREATE TABLE board_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ri_year VARCHAR(15) NOT NULL,
  member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  member_name VARCHAR(150) NOT NULL,
  title VARCHAR(100) NOT NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'EXEC' CHECK (category IN ('EXEC', 'DIRECTOR', 'PAST_PRESIDENT')),
  avenue club_avenue,
  email VARCHAR(150),
  photo_url TEXT,
  sort_order INT NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Prospective Membership Applications
CREATE TABLE prospective_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  date_of_birth DATE,
  nic_passport VARCHAR(50),
  occupation_or_university VARCHAR(150) NOT NULL,
  preferred_avenues club_avenue[] NOT NULL DEFAULT '{}',
  skills TEXT[] NOT NULL DEFAULT '{}',
  motivation_statement TEXT NOT NULL,
  cv_url TEXT,
  photo_url TEXT,
  referral_member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  stage application_stage NOT NULL DEFAULT 'APPLIED',
  interview_at TIMESTAMPTZ,
  reviewer_notes TEXT,
  email_verified_at TIMESTAMPTZ,
  inducted_member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Club Events & Flagship Projects
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) UNIQUE NOT NULL,
  summary VARCHAR(320),
  description TEXT,
  avenue club_avenue NOT NULL,
  event_type event_type_enum NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  venue VARCHAR(200) NOT NULL,
  banner_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  is_flagship BOOLEAN NOT NULL DEFAULT FALSE,
  impact_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  partner_logos TEXT[] NOT NULL DEFAULT '{}',
  checkin_secret VARCHAR(100) NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  created_by UUID REFERENCES members(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe public view omitting checkin_secret
CREATE VIEW public_events AS
SELECT
  id, title, slug, summary, description, avenue, event_type,
  start_time, end_time, venue, banner_url, is_public, is_flagship,
  impact_stats, gallery_urls, partner_logos, created_at
FROM events
WHERE is_public = TRUE;

-- 6. Public Event RSVPs
CREATE TABLE rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30),
  attendee_type VARCHAR(30) NOT NULL DEFAULT 'GUEST' CHECK (attendee_type IN ('MEMBER', 'PROSPECTIVE', 'VISITING_ROTARACTOR', 'GUEST')),
  club_or_org VARCHAR(150),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, email)
);

-- 7. Event Attendance Logs
CREATE TABLE event_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  prospective_id UUID REFERENCES prospective_applications(id) ON DELETE SET NULL,
  guest_name VARCHAR(150),
  check_in_method checkin_method_enum NOT NULL,
  idempotency_key VARCHAR(100) UNIQUE,
  checked_in_by UUID REFERENCES members(id) ON DELETE SET NULL,
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT attendance_subject_chk CHECK (
    member_id IS NOT NULL OR prospective_id IS NOT NULL OR guest_name IS NOT NULL
  )
);

CREATE UNIQUE INDEX uniq_attendance_member ON event_attendance(event_id, member_id) WHERE member_id IS NOT NULL;
CREATE UNIQUE INDEX uniq_attendance_prospective ON event_attendance(event_id, prospective_id) WHERE prospective_id IS NOT NULL;

-- 8. District Citations & Reporting Tracker
CREATE TABLE citations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ri_year VARCHAR(15) NOT NULL,
  quarter VARCHAR(10) NOT NULL DEFAULT 'Q1',
  category VARCHAR(100) NOT NULL,
  criterion_code VARCHAR(30) NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  owner_avenue club_avenue,
  assigned_director_id UUID REFERENCES members(id) ON DELETE SET NULL,
  deadline DATE NOT NULL,
  status citation_status NOT NULL DEFAULT 'NOT_STARTED',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(ri_year, criterion_code)
);

-- Many-to-many link between Citations and Events
CREATE TABLE citation_events (
  citation_id UUID NOT NULL REFERENCES citations(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (citation_id, event_id)
);

-- Evidence Vault items per Citation
CREATE TABLE citation_evidence (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citation_id UUID NOT NULL REFERENCES citations(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  evidence_type VARCHAR(40) NOT NULL DEFAULT 'DOCUMENT' CHECK (evidence_type IN ('DOCUMENT', 'IMAGE', 'PR_LINK', 'ATTENDANCE_SHEET', 'MINUTES')),
  file_url TEXT NOT NULL,
  uploaded_by UUID REFERENCES members(id) ON DELETE SET NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Partner, Sponsor & Twin-Club Inquiries
CREATE TABLE partner_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name VARCHAR(150) NOT NULL,
  contact_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30),
  inquiry_type VARCHAR(40) NOT NULL CHECK (inquiry_type IN ('SPONSORSHIP', 'TWIN_CLUB', 'COMMUNITY_PROJECT', 'GENERAL')),
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_DISCUSSION', 'CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Notification & Audit Logs
CREATE TABLE notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  citation_id UUID REFERENCES citations(id) ON DELETE CASCADE,
  recipient_email VARCHAR(150) NOT NULL,
  window_label VARCHAR(20) NOT NULL, -- '14D', '7D', '48H'
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(citation_id, recipient_email, window_label)
);

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_member_id UUID REFERENCES members(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id VARCHAR(100),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance Indexes
CREATE INDEX idx_attendance_event ON event_attendance(event_id);
CREATE INDEX idx_attendance_member ON event_attendance(member_id);
CREATE INDEX idx_citations_deadline ON citations(deadline, status);
CREATE INDEX idx_prospectives_stage ON prospective_applications(stage);
CREATE INDEX idx_board_terms_year ON board_terms(ri_year, sort_order);
