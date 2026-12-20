import { NextResponse } from 'next/server';
import { getAuthContext } from '@/lib/auth/rbac';
import {
  ALLOWED_DOC_MIME,
  ALLOWED_IMAGE_MIME,
  MAX_AVATAR_BYTES,
  MAX_DOC_BYTES,
  validateUploadFile,
} from '@/lib/security/upload';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const ctx = await getAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
  }

  const file = formData.get('file');
  const kind = String(formData.get('kind') ?? 'document');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File is required' }, { status: 400 });
  }

  const isAvatar = kind === 'avatar';
  const validation = validateUploadFile(file, {
    allowedMime: isAvatar ? ALLOWED_IMAGE_MIME : ALLOWED_DOC_MIME,
    maxBytes: isAvatar ? MAX_AVATAR_BYTES : MAX_DOC_BYTES,
  });

  if (!validation.valid || !validation.sanitizedName) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const bucket = isAvatar ? 'avatars' : 'member-documents';
  const storagePath = `${ctx.userId}/${validation.sanitizedName}`;
  const buffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 400 });
  }

  return NextResponse.json({
    bucket,
    storagePath,
    mimeType: file.type,
    sizeBytes: file.size,
  });
}
