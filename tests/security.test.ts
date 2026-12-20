import { describe, expect, it } from 'vitest';
import { pickLocalized } from '@/i18n';
import { parseAndVerifyQrToken, signVerificationToken } from '@/lib/security/qr';
import { checkRateLimit } from '@/lib/security/rate-limit';
import {
  ALLOWED_DOC_MIME,
  MAX_DOC_BYTES,
  validateUploadFile,
} from '@/lib/security/upload';

describe('Security & Multilingual Utilities', () => {
  it('signs and verifies QR membership tokens without exposing PII', () => {
    const rawUuid = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';
    const signed = signVerificationToken(rawUuid);
    const verified = parseAndVerifyQrToken(signed);
    expect(verified.valid).toBe(true);
    expect(verified.token).toBe(rawUuid);

    const tampered = `${rawUuid}.0000000000000000`;
    expect(parseAndVerifyQrToken(tampered).valid).toBe(false);
  });

  it('rejects disallowed upload MIME types and oversized files', () => {
    const badMime = validateUploadFile(
      { name: 'payload.exe', type: 'application/x-msdownload', size: 1024 },
      { allowedMime: ALLOWED_DOC_MIME, maxBytes: MAX_DOC_BYTES }
    );
    expect(badMime.valid).toBe(false);

    const okPdf = validateUploadFile(
      { name: 'id card.pdf', type: 'application/pdf', size: 2048 },
      { allowedMime: ALLOWED_DOC_MIME, maxBytes: MAX_DOC_BYTES }
    );
    expect(okPdf.valid).toBe(true);
  });

  it('enforces sliding-window rate limits', () => {
    const key = `test:${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });

  it('falls back deterministically when translation is missing', () => {
    const row = {
      title_th: 'ภาษาไทย',
      title_zh: null,
      title_en: 'English Title',
    };
    expect(pickLocalized(row, 'title', 'zh')).toBe('ภาษาไทย');
    expect(pickLocalized(row, 'title', 'en')).toBe('English Title');
  });
});
