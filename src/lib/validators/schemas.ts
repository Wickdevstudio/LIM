import { z } from 'zod';

export const membershipApplicationSchema = z.object({
  thai_first_name: z.string().trim().min(1, 'validation.required').max(120),
  thai_last_name: z.string().trim().min(1, 'validation.required').max(120),
  chinese_name: z.string().trim().max(80).optional().nullable(),
  english_first_name: z.string().trim().max(120).optional().nullable(),
  english_last_name: z.string().trim().max(120).optional().nullable(),
  date_of_birth: z.string().optional().nullable(),
  branch_id: z.string().uuid().optional().nullable(),
  generation_id: z.string().uuid().optional().nullable(),
  phone: z.string().trim().min(8, 'validation.invalidPhone').max(30),
  email: z.string().trim().email('validation.invalidEmail'),
  line_id: z.string().trim().max(60).optional().nullable(),
  address_line: z.string().trim().min(3, 'validation.required').max(300),
  province: z.string().trim().min(1, 'validation.required').max(100),
  postal_code: z.string().trim().max(20).optional().nullable(),
  father_name: z.string().trim().max(150).optional().nullable(),
  mother_name: z.string().trim().max(150).optional().nullable(),
  ancestral_origin: z.string().trim().max(150).optional().nullable(),
  relationship_notes: z.string().trim().max(1000).optional().nullable(),
  pdpa_consent: z.literal(true, {
    errorMap: () => ({ message: 'validation.consentRequired' }),
  }),
  action: z.enum(['DRAFT', 'SUBMITTED']).default('SUBMITTED'),
});

export const memberProfileUpdateSchema = z.object({
  phone: z.string().trim().min(8).max(30),
  line_id: z.string().trim().max(60).optional().nullable(),
  address_line: z.string().trim().min(3).max(300),
  province: z.string().trim().min(1).max(100),
  postal_code: z.string().trim().max(20).optional().nullable(),
  privacy_show_name_on_qr: z.boolean().default(true),
});

export const correctionRequestSchema = z.object({
  field_name: z.string().trim().min(1).max(80),
  requested_value: z.string().trim().min(1).max(500),
  reason: z.string().trim().min(5).max(1000),
});

export const applicationReviewSchema = z.object({
  decision: z.enum(['UNDER_REVIEW', 'NEEDS_CORRECTION', 'APPROVED', 'REJECTED']),
  notes: z.string().trim().max(1000).optional().nullable(),
  membership_type: z
    .enum(['ORDINARY', 'LIFETIME', 'YOUTH', 'HONORARY'])
    .optional(),
});

export const ancestorSchema = z.object({
  branch_id: z.string().uuid().optional().nullable(),
  generation_id: z.string().uuid().optional().nullable(),
  name_th: z.string().trim().min(1).max(180),
  name_zh: z.string().trim().max(120).optional().nullable(),
  name_en: z.string().trim().max(180).optional().nullable(),
  courtesy_name_zh: z.string().trim().max(120).optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'UNKNOWN']).default('UNKNOWN'),
  birth_year: z.coerce.number().int().min(-1500).max(2100).optional().nullable(),
  death_year: z.coerce.number().int().min(-1500).max(2100).optional().nullable(),
  is_living: z.boolean().default(false),
  is_unknown_placeholder: z.boolean().default(false),
  is_incomplete: z.boolean().default(false),
  has_conflicting_records: z.boolean().default(false),
  conflict_notes: z.string().trim().max(1000).optional().nullable(),
  privacy_level: z.enum(['PUBLIC', 'MEMBER', 'OFFICER', 'ADMIN']).default('MEMBER'),
  verification_status: z
    .enum(['UNVERIFIED', 'PENDING', 'VERIFIED', 'DISPUTED'])
    .default('UNVERIFIED'),
  origin_province_zh: z.string().trim().max(120).optional().nullable(),
  biography_th: z.string().trim().max(3000).optional().nullable(),
  biography_zh: z.string().trim().max(3000).optional().nullable(),
  biography_en: z.string().trim().max(3000).optional().nullable(),
  historical_notes: z.string().trim().max(2000).optional().nullable(),
});

export const relationshipSchema = z
  .object({
    person_a_id: z.string().uuid(),
    person_b_id: z.string().uuid(),
    relationship_type: z.enum(['PARENT_CHILD', 'SPOUSE', 'ADOPTIVE_PARENT']),
    certainty_level: z
      .enum(['CONFIRMED', 'PROBABLE', 'DISPUTED'])
      .default('CONFIRMED'),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine((d) => d.person_a_id !== d.person_b_id, {
    message: 'Cannot create a relationship to the same person',
  });

export const genealogyChangeRequestSchema = z.object({
  target_ancestor_id: z.string().uuid().optional().nullable(),
  request_type: z.enum([
    'ADD_PERSON',
    'EDIT_PERSON',
    'ADD_RELATIONSHIP',
    'REPORT_CONFLICT',
  ]),
  proposed_payload: z.record(z.unknown()),
  reason: z.string().trim().min(5).max(1500),
  source_reference: z.string().trim().max(500).optional().nullable(),
});

export const newsSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  category_id: z.string().uuid().optional().nullable(),
  branch_id: z.string().uuid().optional().nullable(),
  title_th: z.string().trim().min(1).max(240),
  title_zh: z.string().trim().max(240).optional().nullable(),
  title_en: z.string().trim().max(240).optional().nullable(),
  excerpt_th: z.string().trim().max(500).optional().nullable(),
  excerpt_zh: z.string().trim().max(500).optional().nullable(),
  excerpt_en: z.string().trim().max(500).optional().nullable(),
  content_th: z.string().trim().min(1),
  content_zh: z.string().trim().optional().nullable(),
  content_en: z.string().trim().optional().nullable(),
  tags: z.array(z.string().trim()).default([]),
  is_featured: z.boolean().default(false),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  scheduled_at: z.string().optional().nullable(),
});

export const announcementSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  branch_id: z.string().uuid().optional().nullable(),
  priority: z.enum(['NORMAL', 'IMPORTANT', 'URGENT']).default('NORMAL'),
  title_th: z.string().trim().min(1).max(240),
  title_zh: z.string().trim().max(240).optional().nullable(),
  title_en: z.string().trim().max(240).optional().nullable(),
  content_th: z.string().trim().min(1),
  content_zh: z.string().trim().optional().nullable(),
  content_en: z.string().trim().optional().nullable(),
  status: z.enum(['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
  expires_at: z.string().optional().nullable(),
});

export const eventSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  branch_id: z.string().uuid().optional().nullable(),
  title_th: z.string().trim().min(1).max(240),
  title_zh: z.string().trim().max(240).optional().nullable(),
  title_en: z.string().trim().max(240).optional().nullable(),
  description_th: z.string().trim().min(1),
  description_zh: z.string().trim().optional().nullable(),
  description_en: z.string().trim().optional().nullable(),
  location_th: z.string().trim().min(1).max(240),
  location_zh: z.string().trim().max(240).optional().nullable(),
  location_en: z.string().trim().max(240).optional().nullable(),
  start_at: z.string().min(1),
  end_at: z.string().min(1),
  registration_deadline: z.string().optional().nullable(),
  capacity: z.coerce.number().int().positive().optional().nullable(),
  requires_membership: z.boolean().default(false),
  status: z
    .enum(['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED', 'ARCHIVED'])
    .default('DRAFT'),
});
