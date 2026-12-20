export const ALLOWED_IMAGE_MIME = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_DOC_MIME = [
  'image/jpeg',
  'image/png',
  'application/pdf',
] as const;

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
  sanitizedName?: string;
}

export function validateUploadFile(
  file: { name: string; type: string; size: number },
  options: {
    allowedMime: readonly string[];
    maxBytes: number;
  }
): UploadValidationResult {
  if (!options.allowedMime.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type: ${file.type || 'unknown'}`,
    };
  }

  if (file.size <= 0 || file.size > options.maxBytes) {
    return {
      valid: false,
      error: `File size must be between 1 byte and ${Math.round(options.maxBytes / (1024 * 1024))} MB`,
    };
  }

  const cleanBase = file.name
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_{2,}/g, '_')
    .slice(0, 80);

  return {
    valid: true,
    sanitizedName: `${Date.now()}-${cleanBase}`,
  };
}
