import { NextResponse } from 'next/server';
import { getAuthContext, hasPermission } from '@/lib/auth/rbac';
import { DEV_GENEALOGY_EDGES, DEV_GENEALOGY_NODES } from '@/lib/dev-data';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { AncestorNode, AuthContext, FamilyRelationshipEdge } from '@/types/domain';

export const dynamic = 'force-dynamic';

function canViewNode(node: AncestorNode, ctx: AuthContext | null): boolean {
  if (hasPermission(ctx, 'genealogy:manage', node.branch_id)) return true;
  if (hasPermission(ctx, 'genealogy:read', node.branch_id)) {
    return node.privacy_level !== 'ADMIN';
  }
  if (ctx?.member?.status === 'ACTIVE') {
    return node.privacy_level === 'PUBLIC' || node.privacy_level === 'MEMBER';
  }
  return node.privacy_level === 'PUBLIC' && !node.is_living;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rootId = searchParams.get('rootId');
  const depth = Math.min(3, Math.max(1, Number(searchParams.get('depth') || '2')));
  const ctx = await getAuthContext();
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    const visibleNodes = DEV_GENEALOGY_NODES.filter((n) => canViewNode(n, ctx));
    const visibleIds = new Set(visibleNodes.map((n) => n.id));
    const visibleEdges = DEV_GENEALOGY_EDGES.filter(
      (e) => visibleIds.has(e.person_a_id) && visibleIds.has(e.person_b_id)
    );
    return NextResponse.json({
      nodes: visibleNodes,
      edges: visibleEdges,
      rootId: rootId ?? visibleNodes[0]?.id ?? null,
    });
  }

  let currentFrontier: string[] = [];
  if (rootId) {
    currentFrontier = [rootId];
  } else {
    const { data: roots } = await supabase
      .from('ancestors')
      .select('id')
      .is('deleted_at', null)
      .order('created_at', { ascending: true })
      .limit(3);
    currentFrontier = (roots ?? []).map((r) => r.id);
  }

  const visitedNodeIds = new Set<string>(currentFrontier);
  const collectedEdges: FamilyRelationshipEdge[] = [];
  const seenEdgeIds = new Set<string>();

  for (let hop = 0; hop < depth && currentFrontier.length > 0; hop++) {
    const idList = currentFrontier.join(',');
    const { data: rels } = await supabase
      .from('family_relationships')
      .select('*')
      .or(`person_a_id.in.(${idList}),person_b_id.in.(${idList})`)
      .limit(120);

    const nextFrontier = new Set<string>();
    for (const rel of (rels as FamilyRelationshipEdge[]) ?? []) {
      if (!seenEdgeIds.has(rel.id)) {
        seenEdgeIds.add(rel.id);
        collectedEdges.push(rel);
      }
      if (!visitedNodeIds.has(rel.person_a_id)) {
        visitedNodeIds.add(rel.person_a_id);
        nextFrontier.add(rel.person_a_id);
      }
      if (!visitedNodeIds.has(rel.person_b_id)) {
        visitedNodeIds.add(rel.person_b_id);
        nextFrontier.add(rel.person_b_id);
      }
    }
    currentFrontier = Array.from(nextFrontier).slice(0, 40);
  }

  if (visitedNodeIds.size === 0) {
    return NextResponse.json({ nodes: [], edges: [], rootId: null });
  }

  const { data: rawNodes } = await supabase
    .from('ancestors')
    .select('*')
    .in('id', Array.from(visitedNodeIds))
    .is('deleted_at', null);

  const visibleNodes = ((rawNodes as AncestorNode[]) ?? []).filter((n) =>
    canViewNode(n, ctx)
  );
  const allowedIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = collectedEdges.filter(
    (e) => allowedIds.has(e.person_a_id) && allowedIds.has(e.person_b_id)
  );

  return NextResponse.json({
    nodes: visibleNodes,
    edges: visibleEdges,
    rootId: rootId ?? visibleNodes[0]?.id ?? null,
  });
}
