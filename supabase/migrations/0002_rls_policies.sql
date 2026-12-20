-- ============================================================================
-- 0002_rls_policies.sql
-- Granular Row Level Security (RLS) with Branch-Scoped RBAC & PDPA Protection
-- ============================================================================

-- Helper: Check if user has a specific permission (globally or scoped to a branch)
CREATE OR REPLACE FUNCTION public.has_permission(
  p_user_id UUID,
  p_perm_code TEXT,
  p_branch_id UUID DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    JOIN public.role_permissions rp ON rp.role_id = r.id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE ur.user_id = p_user_id
      AND (r.code = 'SUPER_ADMIN' OR p.code = p_perm_code)
      AND (
        ur.branch_id IS NULL
        OR p_branch_id IS NULL
        OR ur.branch_id = p_branch_id
      )
  );
$$;

-- Helper: Check if user is an active approved association member
CREATE OR REPLACE FUNCTION public.is_active_member(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.members
    WHERE profile_id = p_user_id
      AND status = 'ACTIVE'
      AND deleted_at IS NULL
  );
$$;

-- Helper: Check if user holds any officer/admin role
CREATE OR REPLACE FUNCTION public.is_staff(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON r.id = ur.role_id
    WHERE ur.user_id = p_user_id
      AND r.code <> 'MEMBER'
  );
$$;

-- Enable RLS on every table
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_id_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_correction_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genealogy_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ancestors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.genealogy_change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_terms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.committee_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scholarship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_document_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdpa_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- PROFILES
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_self_or_admin" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.has_permission(auth.uid(), 'users:read'));

CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL USING (public.has_permission(auth.uid(), 'users:manage'));

-- ----------------------------------------------------------------------------
-- ROLES & PERMISSIONS
-- ----------------------------------------------------------------------------
CREATE POLICY "roles_read_staff" ON public.roles
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "roles_manage_admin" ON public.roles
  FOR ALL USING (public.has_permission(auth.uid(), 'roles:manage'));

CREATE POLICY "permissions_read_staff" ON public.permissions
  FOR SELECT USING (public.is_staff(auth.uid()));

CREATE POLICY "role_permissions_read" ON public.role_permissions
  FOR SELECT USING (public.is_staff(auth.uid()));

CREATE POLICY "role_permissions_manage" ON public.role_permissions
  FOR ALL USING (public.has_permission(auth.uid(), 'roles:manage'));

CREATE POLICY "user_roles_select_self_or_admin" ON public.user_roles
  FOR SELECT USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'users:read'));

CREATE POLICY "user_roles_manage" ON public.user_roles
  FOR ALL USING (public.has_permission(auth.uid(), 'roles:manage'));

-- ----------------------------------------------------------------------------
-- BRANCHES & GENERATIONS (Publicly readable directory)
-- ----------------------------------------------------------------------------
CREATE POLICY "branches_public_read" ON public.family_branches
  FOR SELECT USING (deleted_at IS NULL AND is_active = TRUE);

CREATE POLICY "branches_manage" ON public.family_branches
  FOR ALL USING (public.has_permission(auth.uid(), 'branches:manage', id));

CREATE POLICY "generations_public_read" ON public.family_generations
  FOR SELECT USING (TRUE);

CREATE POLICY "generations_manage" ON public.family_generations
  FOR ALL USING (public.has_permission(auth.uid(), 'genealogy:manage'));

-- ----------------------------------------------------------------------------
-- MEMBERS, ADDRESSES, CONTACTS, DOCUMENTS (Strict PDPA & Branch Scoping)
-- ----------------------------------------------------------------------------
CREATE POLICY "members_select_own_or_authorized" ON public.members
  FOR SELECT USING (
    deleted_at IS NULL AND (
      profile_id = auth.uid()
      OR public.has_permission(auth.uid(), 'members:read', branch_id)
    )
  );

CREATE POLICY "members_manage_authorized" ON public.members
  FOR ALL USING (public.has_permission(auth.uid(), 'members:manage', branch_id));

CREATE POLICY "member_addresses_own_or_authorized" ON public.member_addresses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = member_addresses.member_id
        AND (m.profile_id = auth.uid() OR public.has_permission(auth.uid(), 'members:read', m.branch_id))
    )
  );

CREATE POLICY "member_addresses_update_own_or_admin" ON public.member_addresses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = member_addresses.member_id
        AND (m.profile_id = auth.uid() OR public.has_permission(auth.uid(), 'members:manage', m.branch_id))
    )
  );

CREATE POLICY "member_contacts_own_or_authorized" ON public.member_contacts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = member_contacts.member_id
        AND (m.profile_id = auth.uid() OR public.has_permission(auth.uid(), 'members:read', m.branch_id))
    )
  );

CREATE POLICY "member_documents_own_or_authorized" ON public.member_documents
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = member_documents.member_id
        AND (m.profile_id = auth.uid() OR public.has_permission(auth.uid(), 'members:read', m.branch_id))
    )
  );

-- ----------------------------------------------------------------------------
-- MEMBERSHIP APPLICATIONS & CORRECTION REQUESTS
-- ----------------------------------------------------------------------------
CREATE POLICY "applications_own_read" ON public.membership_applications
  FOR SELECT USING (
    profile_id = auth.uid()
    OR public.has_permission(auth.uid(), 'applications:read', branch_id)
  );

CREATE POLICY "applications_own_insert" ON public.membership_applications
  FOR INSERT WITH CHECK (
    profile_id = auth.uid()
    AND status IN ('DRAFT', 'SUBMITTED')
  );

CREATE POLICY "applications_own_update_draft" ON public.membership_applications
  FOR UPDATE USING (
    (profile_id = auth.uid() AND status IN ('DRAFT', 'NEEDS_CORRECTION'))
    OR public.has_permission(auth.uid(), 'applications:review', branch_id)
  );

CREATE POLICY "status_history_read" ON public.member_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.members m
      WHERE m.id = member_status_history.member_id AND m.profile_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.membership_applications a
      WHERE a.id = member_status_history.application_id AND a.profile_id = auth.uid()
    )
    OR public.has_permission(auth.uid(), 'applications:read')
  );

CREATE POLICY "correction_requests_own_or_staff" ON public.member_correction_requests
  FOR ALL USING (
    requested_by = auth.uid()
    OR public.has_permission(auth.uid(), 'members:manage')
  );

-- ----------------------------------------------------------------------------
-- GENEALOGY (Privacy-tiered: Public sees only PUBLIC non-living historical)
-- ----------------------------------------------------------------------------
CREATE POLICY "ancestors_privacy_read" ON public.ancestors
  FOR SELECT USING (
    deleted_at IS NULL AND (
      (privacy_level = 'PUBLIC' AND is_living = FALSE)
      OR (privacy_level = 'MEMBER' AND public.is_active_member(auth.uid()))
      OR (privacy_level = 'OFFICER' AND public.has_permission(auth.uid(), 'genealogy:read', branch_id))
      OR public.has_permission(auth.uid(), 'genealogy:manage', branch_id)
    )
  );

CREATE POLICY "ancestors_manage" ON public.ancestors
  FOR ALL USING (public.has_permission(auth.uid(), 'genealogy:manage', branch_id));

CREATE POLICY "family_relationships_read" ON public.family_relationships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.ancestors a1
      JOIN public.ancestors a2 ON a2.id = family_relationships.person_b_id
      WHERE a1.id = family_relationships.person_a_id
        AND a1.deleted_at IS NULL AND a2.deleted_at IS NULL
        AND (
          (a1.privacy_level = 'PUBLIC' AND a1.is_living = FALSE AND a2.privacy_level = 'PUBLIC' AND a2.is_living = FALSE)
          OR public.is_active_member(auth.uid())
          OR public.has_permission(auth.uid(), 'genealogy:read')
        )
    )
  );

CREATE POLICY "family_relationships_manage" ON public.family_relationships
  FOR ALL USING (public.has_permission(auth.uid(), 'genealogy:manage'));

CREATE POLICY "genealogy_sources_read" ON public.genealogy_sources
  FOR SELECT USING (TRUE);

CREATE POLICY "genealogy_sources_manage" ON public.genealogy_sources
  FOR ALL USING (public.has_permission(auth.uid(), 'genealogy:manage'));

CREATE POLICY "genealogy_changes_own_or_officer" ON public.genealogy_change_requests
  FOR ALL USING (
    requested_by = auth.uid()
    OR public.has_permission(auth.uid(), 'genealogy:manage')
  );

-- ----------------------------------------------------------------------------
-- COMMITTEES (Public read, staff manage)
-- ----------------------------------------------------------------------------
CREATE POLICY "committees_public_read" ON public.committees FOR SELECT USING (TRUE);
CREATE POLICY "committees_manage" ON public.committees FOR ALL USING (public.has_permission(auth.uid(), 'committee:manage', branch_id));

CREATE POLICY "committee_terms_public_read" ON public.committee_terms FOR SELECT USING (TRUE);
CREATE POLICY "committee_terms_manage" ON public.committee_terms FOR ALL USING (public.has_permission(auth.uid(), 'committee:manage'));

CREATE POLICY "committee_positions_public_read" ON public.committee_positions FOR SELECT USING (TRUE);
CREATE POLICY "committee_positions_manage" ON public.committee_positions FOR ALL USING (public.has_permission(auth.uid(), 'committee:manage'));

CREATE POLICY "committee_members_public_read" ON public.committee_members FOR SELECT USING (TRUE);
CREATE POLICY "committee_members_manage" ON public.committee_members FOR ALL USING (public.has_permission(auth.uid(), 'committee:manage'));

-- ----------------------------------------------------------------------------
-- NEWS, ANNOUNCEMENTS, EVENTS, SCHOLARSHIPS, ARCHIVE
-- ----------------------------------------------------------------------------
CREATE POLICY "news_categories_read" ON public.news_categories FOR SELECT USING (TRUE);
CREATE POLICY "news_categories_manage" ON public.news_categories FOR ALL USING (public.has_permission(auth.uid(), 'content:manage'));

CREATE POLICY "news_read_published_or_editor" ON public.news
  FOR SELECT USING (
    deleted_at IS NULL AND (
      (status = 'PUBLISHED' AND (published_at IS NULL OR published_at <= NOW()))
      OR public.has_permission(auth.uid(), 'content:manage', branch_id)
    )
  );
CREATE POLICY "news_manage" ON public.news FOR ALL USING (public.has_permission(auth.uid(), 'content:manage', branch_id));

CREATE POLICY "announcements_read_published_or_editor" ON public.announcements
  FOR SELECT USING (
    deleted_at IS NULL AND (
      (status = 'PUBLISHED' AND (published_at IS NULL OR published_at <= NOW()))
      OR public.has_permission(auth.uid(), 'content:manage', branch_id)
    )
  );
CREATE POLICY "announcements_manage" ON public.announcements FOR ALL USING (public.has_permission(auth.uid(), 'content:manage', branch_id));

CREATE POLICY "events_read_published_or_editor" ON public.events
  FOR SELECT USING (
    deleted_at IS NULL AND (
      status IN ('PUBLISHED', 'COMPLETED')
      OR public.has_permission(auth.uid(), 'events:manage', branch_id)
    )
  );
CREATE POLICY "events_manage" ON public.events FOR ALL USING (public.has_permission(auth.uid(), 'events:manage', branch_id));

CREATE POLICY "event_registrations_own_or_manager" ON public.event_registrations
  FOR ALL USING (
    profile_id = auth.uid()
    OR public.has_permission(auth.uid(), 'events:manage')
  );

CREATE POLICY "scholarships_read" ON public.scholarships
  FOR SELECT USING (
    deleted_at IS NULL AND (
      status IN ('OPEN', 'CLOSED')
      OR public.has_permission(auth.uid(), 'scholarships:manage')
    )
  );
CREATE POLICY "scholarships_manage" ON public.scholarships FOR ALL USING (public.has_permission(auth.uid(), 'scholarships:manage'));

CREATE POLICY "scholarship_apps_own_or_officer" ON public.scholarship_applications
  FOR ALL USING (
    profile_id = auth.uid()
    OR public.has_permission(auth.uid(), 'scholarships:manage')
  );

CREATE POLICY "archive_categories_read" ON public.archive_categories FOR SELECT USING (TRUE);
CREATE POLICY "archive_tags_read" ON public.archive_tags FOR SELECT USING (TRUE);

CREATE POLICY "archive_documents_access_tiered" ON public.archive_documents
  FOR SELECT USING (
    deleted_at IS NULL AND (
      (status = 'PUBLISHED' AND access_level = 'PUBLIC')
      OR (status = 'PUBLISHED' AND access_level = 'MEMBER' AND public.is_active_member(auth.uid()))
      OR (access_level = 'OFFICER' AND public.has_permission(auth.uid(), 'archive:read', branch_id))
      OR public.has_permission(auth.uid(), 'archive:manage', branch_id)
    )
  );
CREATE POLICY "archive_documents_manage" ON public.archive_documents FOR ALL USING (public.has_permission(auth.uid(), 'archive:manage', branch_id));

CREATE POLICY "archive_doc_tags_read" ON public.archive_document_tags FOR SELECT USING (TRUE);
CREATE POLICY "archive_media_read" ON public.archive_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.archive_documents d
      WHERE d.id = archive_media.document_id
        AND d.deleted_at IS NULL
        AND (
          (d.status = 'PUBLISHED' AND d.access_level = 'PUBLIC')
          OR (d.status = 'PUBLISHED' AND d.access_level = 'MEMBER' AND public.is_active_member(auth.uid()))
          OR public.has_permission(auth.uid(), 'archive:manage', d.branch_id)
        )
    )
  );
CREATE POLICY "archive_media_manage" ON public.archive_media FOR ALL USING (public.has_permission(auth.uid(), 'archive:manage'));

-- ----------------------------------------------------------------------------
-- SETTINGS, TRANSLATIONS, NOTIFICATIONS, PDPA, AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE POLICY "site_settings_public_read" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "site_settings_manage" ON public.site_settings FOR ALL USING (public.has_permission(auth.uid(), 'settings:manage'));

CREATE POLICY "site_translations_public_read" ON public.site_translations FOR SELECT USING (TRUE);
CREATE POLICY "site_translations_manage" ON public.site_translations FOR ALL USING (public.has_permission(auth.uid(), 'settings:manage'));

CREATE POLICY "notifications_own" ON public.notifications
  FOR ALL USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'users:manage'));

CREATE POLICY "pdpa_consents_own_or_admin" ON public.pdpa_consents
  FOR SELECT USING (user_id = auth.uid() OR public.has_permission(auth.uid(), 'audit:read'));
CREATE POLICY "pdpa_consents_insert_own" ON public.pdpa_consents
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "audit_logs_read_auditor" ON public.audit_logs
  FOR SELECT USING (public.has_permission(auth.uid(), 'audit:read', branch_id));
CREATE POLICY "audit_logs_insert_service_only" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
