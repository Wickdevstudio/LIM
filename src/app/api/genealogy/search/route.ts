import { NextResponse } from 'next/server';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { DEV_GENEALOGY_NODES } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { AncestorNode } from '@/types/domain';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.trim() ?? '';
  if (q.length < 1) {
    return NextResponse.json({ results: [] });
  }

  const ctx = await getAuthContext();
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    const filtered = DEV_GENEALOGY_NODES.filter(
      (n) =>
        (n.privacy_level === 'PUBLIC' && !n.is_living) &&
        [n.name_th, n.name_zh, n.name_en]
          .filter(Boolean)
          .some((v) => v!.toLowerCase().includes(q.toLowerCase()))
    );
    return NextResponse.json({ results: filtered });
  }

  const { data } = await supabase
    .from('ancestors')
    .select('id, name_th, name_zh, name_en, birth_year, death_year, is_living, privacy_level, verification_status, branch_id')
    .is('deleted_at', null)
    .or(`name_th.ilike.%${q}%,name_zh.ilike.%${q}%,name_en.ilike.%${q}%`)
    .limit(25);

  const results = ((data as AncestorNode[]) ?? []).filter((n) => {
    if (hasPermission(ctx, 'genealogy:manage', n.branch_id)) return true;
    if (hasPermission(ctx, 'genealogy:read', n.branch_id)) return n.privacy_level !== 'ADMIN';
    if (ctx?.member?.status === 'ACTIVE') {
      return n.privacy_level === 'PUBLIC' || n.privacy_level === 'MEMBER';
    }
    return n.privacy_level === 'PUBLIC' && !n.is_living;
  });

  return NextResponse.json({ results });
}
