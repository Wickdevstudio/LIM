import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Generates a short HMAC signature appended to an opaque verification token.
 * The URL contains ONLY the opaque token + HMAC signature — never PII.
 */
export function signVerificationToken(token: string): string {
  const secret =
    process.env.QR_VERIFICATION_SECRET || 'dev-only-qr-secret-change-in-prod';
  const sig = createHmac('sha256', secret)
    .update(token)
    .digest('hex')
    .slice(0, 16);
  return `${token}.${sig}`;
}

export function parseAndVerifyQrToken(
  signedValue: string
): { valid: boolean; token: string | null } {
  const parts = signedValue.split('.');
  if (parts.length === 1) {
    // Support raw UUID lookup when direct token is used
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return { valid: uuidRegex.test(parts[0]), token: uuidRegex.test(parts[0]) ? parts[0] : null };
  }
  if (parts.length !== 2) return { valid: false, token: null };

  const [token, providedSig] = parts;
  const expected = signVerificationToken(token).split('.')[1];
  try {
    const a = Buffer.from(providedSig, 'utf8');
    const b = Buffer.from(expected, 'utf8');
    if (a.length !== b.length) return { valid: false, token: null };
    return {
      valid: timingSafeEqual(a, b),
      token: timingSafeEqual(a, b) ? token : null,
    };
  } catch {
    return { valid: false, token: null };
  }
}
