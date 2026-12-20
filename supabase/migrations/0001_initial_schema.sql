-- ============================================================================
-- 0001_initial_schema.sql
-- The Lim Family Association of Thailand (สมาคมตระกูลลิ้มแห่งประเทศไทย)
-- Normalized PostgreSQL Schema designed for tens of thousands of members
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ----------------------------------------------------------------------------
-- Utility Trigger: Automatic updated_at maintenance
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 1. SECURITY, RBAC & AUDIT TABLES
-- ============================================================================

CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  module TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.role_permissions (
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_id, permission_id)
);

-- ============================================================================
-- 2. PROFILES & FAMILY BRANCHES / GENERATIONS (CORE REFERENCES)
-- ============================================================================

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT,
  avatar_url TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'th' CHECK (preferred_locale IN ('th', 'zh', 'en')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.family_branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL CHECK (region IN ('BANGKOK_HQ', 'CENTRAL', 'NORTH', 'NORTHEAST', 'EAST', 'SOUTH', 'OVERSEAS')),
  province TEXT NOT NULL,
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  address_th TEXT,
  address_zh TEXT,
  address_en TEXT,
  phone TEXT,
  email TEXT,
  history_th TEXT,
  history_zh TEXT,
  history_en TEXT,
  activities_th TEXT,
  activities_zh TEXT,
  activities_en TEXT,
  is_headquarters BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_family_branches_region ON public.family_branches(region) WHERE deleted_at IS NULL;

CREATE TABLE public.family_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  generation_number INTEGER NOT NULL UNIQUE CHECK (generation_number > 0),
  poem_character_zh TEXT,
  title_th TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_en TEXT NOT NULL,
  notes_th TEXT,
  notes_zh TEXT,
  notes_en TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id, branch_id)
);

CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_branch_id ON public.user_roles(branch_id);

-- ============================================================================
-- 3. MEMBERSHIP & APPLICATIONS
-- ============================================================================

CREATE TABLE public.member_id_sequences (
  year_be INTEGER PRIMARY KEY,
  last_seq INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.generate_next_member_code()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_be INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER + 543;
  next_val INTEGER;
BEGIN
  INSERT INTO public.member_id_sequences(year_be, last_seq)
  VALUES (current_be, 1)
  ON CONFLICT (year_be)
  DO UPDATE SET last_seq = public.member_id_sequences.last_seq + 1, updated_at = NOW()
  RETURNING last_seq INTO next_val;

  RETURN 'LIM-' || current_be::TEXT || '-' || LPAD(next_val::TEXT, 5, '0');
END;
$$;

CREATE TABLE public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
  member_code TEXT UNIQUE,
  verification_token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  generation_id UUID REFERENCES public.family_generations(id) ON DELETE SET NULL,
  thai_first_name TEXT NOT NULL,
  thai_last_name TEXT NOT NULL,
  chinese_name TEXT,
  english_first_name TEXT,
  english_last_name TEXT,
  date_of_birth DATE,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  membership_type TEXT NOT NULL DEFAULT 'ORDINARY' CHECK (membership_type IN ('ORDINARY', 'LIFETIME', 'YOUTH', 'HONORARY')),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'INACTIVE', 'DECEASED')),
  photo_url TEXT,
  card_issue_date DATE,
  card_expiry_date DATE,
  privacy_show_name_on_qr BOOLEAN NOT NULL DEFAULT TRUE,
  family_relationship_notes TEXT,
  joined_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_members_branch_status ON public.members(branch_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_members_status ON public.members(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_members_verification_token ON public.members(verification_token);
CREATE INDEX idx_members_name_trgm ON public.members USING gin ((thai_first_name || ' ' || thai_last_name || ' ' || COALESCE(chinese_name, '') || ' ' || COALESCE(english_first_name, '') || ' ' || COALESCE(english_last_name, '')) gin_trgm_ops);

CREATE TABLE public.member_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  address_type TEXT NOT NULL DEFAULT 'PRIMARY' CHECK (address_type IN ('PRIMARY', 'MAILING', 'ANCESTRAL')),
  address_line TEXT NOT NULL,
  subdistrict TEXT,
  district TEXT,
  province TEXT NOT NULL,
  postal_code TEXT,
  country TEXT NOT NULL DEFAULT 'Thailand',
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_member_addresses_member ON public.member_addresses(member_id);

CREATE TABLE public.member_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  contact_type TEXT NOT NULL CHECK (contact_type IN ('PHONE', 'MOBILE', 'EMAIL', 'LINE', 'WECHAT', 'EMERGENCY')),
  contact_value TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_member_contacts_member ON public.member_contacts(member_id);

CREATE TABLE public.member_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('ID_CARD_COPY', 'HOUSE_REG', 'PHOTO', 'SCHOLARSHIP_DOC', 'GENEALOGY_PROOF', 'OTHER')),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL,
  verified_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_member_documents_member ON public.member_documents(member_id);

CREATE TABLE public.membership_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  generation_id UUID REFERENCES public.family_generations(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'NEEDS_CORRECTION', 'APPROVED', 'REJECTED')),
  thai_first_name TEXT NOT NULL,
  thai_last_name TEXT NOT NULL,
  chinese_name TEXT,
  english_first_name TEXT,
  english_last_name TEXT,
  date_of_birth DATE,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  line_id TEXT,
  address_line TEXT NOT NULL,
  province TEXT NOT NULL,
  postal_code TEXT,
  father_name TEXT,
  mother_name TEXT,
  ancestral_origin TEXT,
  relationship_notes TEXT,
  photo_storage_path TEXT,
  supporting_doc_paths TEXT[] NOT NULL DEFAULT '{}',
  pdpa_consent BOOLEAN NOT NULL DEFAULT FALSE,
  pdpa_consent_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  correction_notes TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_membership_applications_profile ON public.membership_applications(profile_id);
CREATE INDEX idx_membership_applications_status_branch ON public.membership_applications(status, branch_id);

CREATE TABLE public.member_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES public.members(id) ON DELETE CASCADE,
  application_id UUID REFERENCES public.membership_applications(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  reason TEXT,
  changed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_member_status_history_member ON public.member_status_history(member_id);
CREATE INDEX idx_member_status_history_app ON public.member_status_history(application_id);

CREATE TABLE public.member_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  current_value TEXT,
  requested_value TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. GENEALOGY TABLES
-- ============================================================================

CREATE TABLE public.genealogy_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  author TEXT,
  publication_year INTEGER,
  citation TEXT NOT NULL,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.ancestors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  linked_member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  generation_id UUID REFERENCES public.family_generations(id) ON DELETE SET NULL,
  name_th TEXT NOT NULL,
  name_zh TEXT,
  name_en TEXT,
  courtesy_name_zh TEXT,
  gender TEXT NOT NULL DEFAULT 'UNKNOWN' CHECK (gender IN ('MALE', 'FEMALE', 'UNKNOWN')),
  birth_year INTEGER,
  death_year INTEGER,
  is_living BOOLEAN NOT NULL DEFAULT FALSE,
  is_unknown_placeholder BOOLEAN NOT NULL DEFAULT FALSE,
  is_incomplete BOOLEAN NOT NULL DEFAULT FALSE,
  has_conflicting_records BOOLEAN NOT NULL DEFAULT FALSE,
  conflict_notes TEXT,
  privacy_level TEXT NOT NULL DEFAULT 'MEMBER' CHECK (privacy_level IN ('PUBLIC', 'MEMBER', 'OFFICER', 'ADMIN')),
  verification_status TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (verification_status IN ('UNVERIFIED', 'PENDING', 'VERIFIED', 'DISPUTED')),
  origin_province_zh TEXT,
  biography_th TEXT,
  biography_zh TEXT,
  biography_en TEXT,
  historical_notes TEXT,
  primary_source_id UUID REFERENCES public.genealogy_sources(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_ancestors_branch ON public.ancestors(branch_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_ancestors_generation ON public.ancestors(generation_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_ancestors_privacy ON public.ancestors(privacy_level, is_living) WHERE deleted_at IS NULL;
CREATE INDEX idx_ancestors_search_trgm ON public.ancestors USING gin ((name_th || ' ' || COALESCE(name_zh, '') || ' ' || COALESCE(name_en, '')) gin_trgm_ops);

CREATE TABLE public.family_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  person_a_id UUID NOT NULL REFERENCES public.ancestors(id) ON DELETE CASCADE,
  person_b_id UUID NOT NULL REFERENCES public.ancestors(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('PARENT_CHILD', 'SPOUSE', 'ADOPTIVE_PARENT')),
  certainty_level TEXT NOT NULL DEFAULT 'CONFIRMED' CHECK (certainty_level IN ('CONFIRMED', 'PROBABLE', 'DISPUTED')),
  source_id UUID REFERENCES public.genealogy_sources(id) ON DELETE SET NULL,
  notes TEXT,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_no_self_relation CHECK (person_a_id <> person_b_id),
  UNIQUE (person_a_id, person_b_id, relationship_type)
);

CREATE INDEX idx_family_rel_a ON public.family_relationships(person_a_id, relationship_type);
CREATE INDEX idx_family_rel_b ON public.family_relationships(person_b_id, relationship_type);

CREATE TABLE public.genealogy_change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_ancestor_id UUID REFERENCES public.ancestors(id) ON DELETE SET NULL,
  requested_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('ADD_PERSON', 'EDIT_PERSON', 'ADD_RELATIONSHIP', 'REPORT_CONFLICT')),
  proposed_payload JSONB NOT NULL,
  reason TEXT NOT NULL,
  source_reference TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_genealogy_changes_status ON public.genealogy_change_requests(status);

-- ============================================================================
-- 5. COMMITTEES & ORGANIZATION
-- ============================================================================

CREATE TABLE public.committees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE CASCADE,
  committee_type TEXT NOT NULL DEFAULT 'EXECUTIVE' CHECK (committee_type IN ('EXECUTIVE', 'SENIOR_ADVISORY', 'BRANCH', 'YOUTH_CLUB', 'SCHOLARS_CLUB')),
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_th TEXT,
  description_zh TEXT,
  description_en TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.committee_terms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  committee_id UUID NOT NULL REFERENCES public.committees(id) ON DELETE CASCADE,
  term_number INTEGER NOT NULL,
  title_th TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_en TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (committee_id, term_number)
);

CREATE TABLE public.committee_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('HONORARY_PRESIDENT', 'PRESIDENT', 'VICE_PRESIDENT', 'SECRETARY', 'TREASURER', 'COMMITTEE_MEMBER', 'OTHER')),
  title_th TEXT NOT NULL,
  title_zh TEXT NOT NULL,
  title_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE public.committee_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term_id UUID NOT NULL REFERENCES public.committee_terms(id) ON DELETE CASCADE,
  position_id UUID NOT NULL REFERENCES public.committee_positions(id) ON DELETE RESTRICT,
  member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  full_name_th TEXT NOT NULL,
  full_name_zh TEXT,
  full_name_en TEXT,
  photo_url TEXT,
  bio_th TEXT,
  bio_zh TEXT,
  bio_en TEXT,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_committee_members_term ON public.committee_members(term_id, sort_order);

-- ============================================================================
-- 6. CONTENT MANAGEMENT (NEWS, ANNOUNCEMENTS, EVENTS, SCHOLARSHIPS, ARCHIVE)
-- ============================================================================

CREATE TABLE public.news_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES public.news_categories(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  excerpt_th TEXT,
  excerpt_zh TEXT,
  excerpt_en TEXT,
  content_th TEXT NOT NULL,
  content_zh TEXT,
  content_en TEXT,
  cover_image_url TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED')),
  scheduled_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_news_status_pub ON public.news(status, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_news_tags ON public.news USING gin (tags);

CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  priority TEXT NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL', 'IMPORTANT', 'URGENT')),
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  content_th TEXT NOT NULL,
  content_zh TEXT,
  content_en TEXT,
  attachment_url TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED')),
  published_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_announcements_status ON public.announcements(status, published_at DESC) WHERE deleted_at IS NULL;

CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  description_th TEXT NOT NULL,
  description_zh TEXT,
  description_en TEXT,
  location_th TEXT NOT NULL,
  location_zh TEXT,
  location_en TEXT,
  cover_image_url TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ,
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  requires_membership BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'ARCHIVED')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_events_start ON public.events(status, start_at) WHERE deleted_at IS NULL;

CREATE TABLE public.event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_id UUID REFERENCES public.members(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'REGISTERED' CHECK (status IN ('REGISTERED', 'WAITLISTED', 'CANCELLED', 'ATTENDED')),
  guest_count INTEGER NOT NULL DEFAULT 0 CHECK (guest_count >= 0 AND guest_count <= 10),
  notes TEXT,
  checked_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (event_id, profile_id)
);

CREATE INDEX idx_event_reg_event ON public.event_registrations(event_id, status);

CREATE TABLE public.scholarships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  academic_year TEXT NOT NULL,
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  description_th TEXT NOT NULL,
  description_zh TEXT,
  description_en TEXT,
  eligibility_th TEXT NOT NULL,
  eligibility_zh TEXT,
  eligibility_en TEXT,
  required_documents_th TEXT NOT NULL,
  required_documents_zh TEXT,
  required_documents_en TEXT,
  instructions_th TEXT NOT NULL,
  instructions_zh TEXT,
  instructions_en TEXT,
  amount_display TEXT,
  application_start TIMESTAMPTZ NOT NULL,
  application_end TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'OPEN', 'CLOSED', 'ARCHIVED')),
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE TABLE public.scholarship_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scholarship_id UUID NOT NULL REFERENCES public.scholarships(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  applicant_name TEXT NOT NULL,
  education_level TEXT NOT NULL,
  institution TEXT NOT NULL,
  gpa NUMERIC(3,2),
  statement TEXT NOT NULL,
  document_paths TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED')),
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_notes TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (scholarship_id, profile_id)
);

CREATE TABLE public.archive_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.archive_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_th TEXT NOT NULL,
  name_zh TEXT NOT NULL,
  name_en TEXT NOT NULL
);

CREATE TABLE public.archive_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.archive_categories(id) ON DELETE SET NULL,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  item_type TEXT NOT NULL CHECK (item_type IN ('PHOTOGRAPH', 'DOCUMENT', 'BOOK', 'PUBLICATION', 'MEETING_RECORD', 'VIDEO', 'HISTORICAL_EVENT')),
  access_level TEXT NOT NULL DEFAULT 'PUBLIC' CHECK (access_level IN ('PUBLIC', 'MEMBER', 'OFFICER', 'ADMIN')),
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  description_th TEXT,
  description_zh TEXT,
  description_en TEXT,
  event_year INTEGER,
  source_credit TEXT,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_archive_docs_access_status ON public.archive_documents(access_level, status) WHERE deleted_at IS NULL;

CREATE TABLE public.archive_document_tags (
  document_id UUID NOT NULL REFERENCES public.archive_documents(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.archive_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (document_id, tag_id)
);

CREATE TABLE public.archive_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.archive_documents(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  public_url TEXT,
  mime_type TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 7. WEBSITE SETTINGS, MULTILINGUAL CONTENT, NOTIFICATIONS, PDPA & AUDIT LOGS
-- ============================================================================

CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value_th TEXT,
  value_zh TEXT,
  value_en TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.site_translations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  translation_key TEXT NOT NULL UNIQUE,
  namespace TEXT NOT NULL DEFAULT 'common',
  text_th TEXT NOT NULL,
  text_zh TEXT,
  text_en TEXT,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title_th TEXT NOT NULL,
  title_zh TEXT,
  title_en TEXT,
  body_th TEXT NOT NULL,
  body_zh TEXT,
  body_en TEXT,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);

CREATE TABLE public.pdpa_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  policy_version TEXT NOT NULL DEFAULT '2026-v1',
  accepted BOOLEAN NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  branch_id UUID REFERENCES public.family_branches(id) ON DELETE SET NULL,
  before_data JSONB,
  after_data JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- ----------------------------------------------------------------------------
-- Attach updated_at triggers
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'roles', 'profiles', 'family_branches', 'family_generations', 'members',
    'member_addresses', 'member_contacts', 'membership_applications',
    'member_correction_requests', 'genealogy_sources', 'ancestors',
    'family_relationships', 'genealogy_change_requests', 'committees',
    'committee_terms', 'committee_members', 'news', 'announcements', 'events',
    'event_registrations', 'scholarships', 'scholarship_applications',
    'archive_documents', 'site_settings', 'site_translations'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- ----------------------------------------------------------------------------
-- Automatic Profile Creation on Supabase Auth Signup
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  member_role_id UUID;
BEGIN
  INSERT INTO public.profiles (id, email, display_name, preferred_locale)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(COALESCE(NEW.email, 'member'), '@', 1)),
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'preferred_locale', ''), 'th')
  )
  ON CONFLICT (id) DO NOTHING;

  SELECT id INTO member_role_id FROM public.roles WHERE code = 'MEMBER' LIMIT 1;
  IF member_role_id IS NOT NULL THEN
    INSERT INTO public.user_roles (user_id, role_id, branch_id)
    VALUES (NEW.id, member_role_id, NULL)
    ON CONFLICT DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
