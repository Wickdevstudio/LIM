export type Locale = 'th' | 'zh' | 'en';

export type RoleCode =
  | 'SUPER_ADMIN'
  | 'PRESIDENT'
  | 'VICE_PRESIDENT'
  | 'SECRETARY'
  | 'TREASURER'
  | 'REGISTRAR'
  | 'GENEALOGY_OFFICER'
  | 'SCHOLARSHIP_OFFICER'
  | 'BRANCH_ADMIN'
  | 'EDITOR'
  | 'AUDITOR'
  | 'MEMBER';

export type PermissionCode =
  | 'dashboard:view'
  | 'members:read'
  | 'members:manage'
  | 'applications:read'
  | 'applications:review'
  | 'genealogy:read'
  | 'genealogy:manage'
  | 'branches:manage'
  | 'committee:manage'
  | 'content:manage'
  | 'events:manage'
  | 'scholarships:manage'
  | 'archive:read'
  | 'archive:manage'
  | 'users:read'
  | 'users:manage'
  | 'roles:manage'
  | 'audit:read'
  | 'settings:manage';

export type MembershipStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'INACTIVE' | 'DECEASED';
export type ApplicationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'NEEDS_CORRECTION'
  | 'APPROVED'
  | 'REJECTED';

export type PrivacyLevel = 'PUBLIC' | 'MEMBER' | 'OFFICER' | 'ADMIN';
export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'DISPUTED';

export interface FamilyBranch {
  id: string;
  slug: string;
  code: string;
  region: 'BANGKOK_HQ' | 'CENTRAL' | 'NORTH' | 'NORTHEAST' | 'EAST' | 'SOUTH' | 'OVERSEAS';
  province: string;
  name_th: string;
  name_zh: string;
  name_en: string;
  address_th: string | null;
  address_zh: string | null;
  address_en: string | null;
  phone: string | null;
  email: string | null;
  history_th: string | null;
  history_zh: string | null;
  history_en: string | null;
  activities_th: string | null;
  activities_zh: string | null;
  activities_en: string | null;
  is_headquarters: boolean;
  is_active: boolean;
}

export interface FamilyGeneration {
  id: string;
  generation_number: number;
  poem_character_zh: string | null;
  title_th: string;
  title_zh: string;
  title_en: string;
  notes_th: string | null;
  notes_zh: string | null;
  notes_en: string | null;
}

export interface MemberRecord {
  id: string;
  profile_id: string | null;
  member_code: string | null;
  verification_token: string;
  branch_id: string | null;
  generation_id: string | null;
  thai_first_name: string;
  thai_last_name: string;
  chinese_name: string | null;
  english_first_name: string | null;
  english_last_name: string | null;
  date_of_birth: string | null;
  is_minor: boolean;
  membership_type: 'ORDINARY' | 'LIFETIME' | 'YOUTH' | 'HONORARY';
  status: MembershipStatus;
  photo_url: string | null;
  card_issue_date: string | null;
  card_expiry_date: string | null;
  privacy_show_name_on_qr: boolean;
  family_relationship_notes: string | null;
  joined_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipApplication {
  id: string;
  profile_id: string;
  member_id: string | null;
  branch_id: string | null;
  generation_id: string | null;
  status: ApplicationStatus;
  thai_first_name: string;
  thai_last_name: string;
  chinese_name: string | null;
  english_first_name: string | null;
  english_last_name: string | null;
  date_of_birth: string | null;
  phone: string;
  email: string;
  line_id: string | null;
  address_line: string;
  province: string;
  postal_code: string | null;
  father_name: string | null;
  mother_name: string | null;
  ancestral_origin: string | null;
  relationship_notes: string | null;
  photo_storage_path: string | null;
  supporting_doc_paths: string[];
  pdpa_consent: boolean;
  pdpa_consent_at: string | null;
  submitted_at: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  correction_notes: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface AncestorNode {
  id: string;
  linked_member_id: string | null;
  branch_id: string | null;
  generation_id: string | null;
  generation_number?: number | null;
  poem_character_zh?: string | null;
  name_th: string;
  name_zh: string | null;
  name_en: string | null;
  courtesy_name_zh: string | null;
  gender: 'MALE' | 'FEMALE' | 'UNKNOWN';
  birth_year: number | null;
  death_year: number | null;
  is_living: boolean;
  is_unknown_placeholder: boolean;
  is_incomplete: boolean;
  has_conflicting_records: boolean;
  conflict_notes: string | null;
  privacy_level: PrivacyLevel;
  verification_status: VerificationStatus;
  origin_province_zh: string | null;
  biography_th: string | null;
  biography_zh: string | null;
  biography_en: string | null;
  historical_notes: string | null;
}

export interface FamilyRelationshipEdge {
  id: string;
  person_a_id: string;
  person_b_id: string;
  relationship_type: 'PARENT_CHILD' | 'SPOUSE' | 'ADOPTIVE_PARENT';
  certainty_level: 'CONFIRMED' | 'PROBABLE' | 'DISPUTED';
  notes: string | null;
}

export interface NewsArticle {
  id: string;
  slug: string;
  category_id: string | null;
  branch_id: string | null;
  title_th: string;
  title_zh: string | null;
  title_en: string | null;
  excerpt_th: string | null;
  excerpt_zh: string | null;
  excerpt_en: string | null;
  content_th: string;
  content_zh: string | null;
  content_en: string | null;
  cover_image_url: string | null;
  tags: string[];
  is_featured: boolean;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
}

export interface AnnouncementItem {
  id: string;
  slug: string;
  branch_id: string | null;
  priority: 'NORMAL' | 'IMPORTANT' | 'URGENT';
  title_th: string;
  title_zh: string | null;
  title_en: string | null;
  content_th: string;
  content_zh: string | null;
  content_en: string | null;
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'ARCHIVED';
  published_at: string | null;
  expires_at: string | null;
}

export interface EventItem {
  id: string;
  slug: string;
  branch_id: string | null;
  title_th: string;
  title_zh: string | null;
  title_en: string | null;
  description_th: string;
  description_zh: string | null;
  description_en: string | null;
  location_th: string;
  location_zh: string | null;
  location_en: string | null;
  cover_image_url: string | null;
  start_at: string;
  end_at: string;
  registration_deadline: string | null;
  capacity: number | null;
  requires_membership: boolean;
  status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED' | 'ARCHIVED';
  registered_count?: number;
}

export interface ScholarshipProgram {
  id: string;
  slug: string;
  academic_year: string;
  title_th: string;
  title_zh: string | null;
  title_en: string | null;
  description_th: string;
  description_zh: string | null;
  description_en: string | null;
  eligibility_th: string;
  eligibility_zh: string | null;
  eligibility_en: string | null;
  required_documents_th: string;
  required_documents_zh: string | null;
  required_documents_en: string | null;
  instructions_th: string;
  instructions_zh: string | null;
  instructions_en: string | null;
  amount_display: string | null;
  application_start: string;
  application_end: string;
  status: 'DRAFT' | 'OPEN' | 'CLOSED' | 'ARCHIVED';
}

export interface ArchiveDocument {
  id: string;
  category_id: string | null;
  branch_id: string | null;
  item_type:
    | 'PHOTOGRAPH'
    | 'DOCUMENT'
    | 'BOOK'
    | 'PUBLICATION'
    | 'MEETING_RECORD'
    | 'VIDEO'
    | 'HISTORICAL_EVENT';
  access_level: PrivacyLevel;
  title_th: string;
  title_zh: string | null;
  title_en: string | null;
  description_th: string | null;
  description_zh: string | null;
  description_en: string | null;
  event_year: number | null;
  source_credit: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  created_at: string;
}

export interface UserRoleAssignment {
  roleCode: RoleCode;
  branchId: string | null;
}

export interface AuthContext {
  userId: string;
  email: string | null;
  displayName: string | null;
  locale: Locale;
  roles: UserRoleAssignment[];
  permissions: PermissionCode[];
  member: MemberRecord | null;
}
