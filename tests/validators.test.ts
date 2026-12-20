import { describe, expect, it } from 'vitest';
import {
  membershipApplicationSchema,
  relationshipSchema,
} from '@/lib/validators/schemas';

describe('Domain Zod Validators', () => {
  it('rejects membership application without PDPA consent', () => {
    const res = membershipApplicationSchema.safeParse({
      thai_first_name: 'สมชาย',
      thai_last_name: 'ลิ้ม',
      phone: '0812345678',
      email: 'somchai@example.com',
      address_line: '1100 Charoen Nakhon',
      province: 'Bangkok',
      pdpa_consent: false,
      action: 'SUBMITTED',
    });
    expect(res.success).toBe(false);
  });

  it('prevents self-referential genealogy relationships', () => {
    const id = '11111111-1111-4111-8111-111111111101';
    const res = relationshipSchema.safeParse({
      person_a_id: id,
      person_b_id: id,
      relationship_type: 'PARENT_CHILD',
    });
    expect(res.success).toBe(false);
  });
});
