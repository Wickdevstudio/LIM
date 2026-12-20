'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertTriangle,
  Expand,
  FileEdit,
  GitBranch,
  Search,
  Shield,
} from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { pickLocalized } from '@/i18n';
import type { AncestorNode, FamilyRelationshipEdge } from '@/types/domain';

function buildFlowLayout(
  ancestors: AncestorNode[],
  relationships: FamilyRelationshipEdge[],
  selectedId: string | null,
  locale: 'th' | 'zh' | 'en'
): { nodes: Node[]; edges: Edge[] } {
  const depthMap = new Map<string, number>();
  const parentEdges = relationships.filter(
    (r) => r.relationship_type === 'PARENT_CHILD' || r.relationship_type === 'ADOPTIVE_PARENT'
  );

  // Compute topological depth for clean hierarchical spacing
  const childIds = new Set(parentEdges.map((e) => e.person_b_id));
  const roots = ancestors.filter((a) => !childIds.has(a.id));
  const queue: Array<{ id: string; level: number }> = (
    roots.length > 0 ? roots : ancestors.slice(0, 1)
  ).map((r) => ({ id: r.id, level: 0 }));

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (depthMap.has(cur.id)) continue;
    depthMap.set(cur.id, cur.level);
    for (const edge of parentEdges) {
      if (edge.person_a_id === cur.id && !depthMap.has(edge.person_b_id)) {
        queue.push({ id: edge.person_b_id, level: cur.level + 1 });
      }
    }
  }

  const levelBuckets = new Map<number, AncestorNode[]>();
  for (const a of ancestors) {
    const lvl = depthMap.get(a.id) ?? 0;
    const bucket = levelBuckets.get(lvl) ?? [];
    bucket.push(a);
    levelBuckets.set(lvl, bucket);
  }

  const nodes: Node[] = [];
  for (const [lvl, list] of levelBuckets.entries()) {
    list.forEach((a, idx) => {
      const displayName = pickLocalized(
        a as unknown as Record<string, unknown>,
        'name',
        locale
      );
      const isSelected = a.id === selectedId;

      nodes.push({
        id: a.id,
        position: {
          x: idx * 270 - ((list.length - 1) * 270) / 2,
          y: lvl * 155,
        },
        data: {
          label: (
            <div className="min-w-[200px] text-left">
              <div className="flex items-center justify-between gap-1 text-[10px] font-semibold uppercase text-heritage-gold-dark">
                <span>
                  {a.generation_number ? `Gen ${a.generation_number}` : 'Lineage Node'}
                </span>
                <span>{a.verification_status}</span>
              </div>
              <p className="mt-1 font-serif text-sm font-bold text-heritage-red">
                {displayName}
              </p>
              {a.name_zh && locale !== 'zh' && (
                <p className="text-xs text-heritage-charcoal-muted">{a.name_zh}</p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-1">
                {a.is_unknown_placeholder && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                    Unknown
                  </span>
                )}
                {a.has_conflicting_records && (
                  <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] text-red-800">
                    Conflict
                  </span>
                )}
              </div>
            </div>
          ),
        },
        style: {
          background: isSelected ? '#FFFDF8' : '#FFFFFF',
          border: isSelected ? '2px solid #711D24' : '1px solid #B99750',
          borderRadius: '10px',
          padding: '10px 12px',
          boxShadow: isSelected
            ? '0 0 0 3px rgba(113,29,36,0.16)'
            : '0 2px 8px rgba(0,0,0,0.06)',
        },
      });
    });
  }

  const edges: Edge[] = relationships.map((r) => ({
    id: r.id,
    source: r.person_a_id,
    target: r.person_b_id,
    label:
      r.relationship_type === 'SPOUSE'
        ? 'Spouse'
        : r.certainty_level !== 'CONFIRMED'
        ? r.certainty_level
        : undefined,
    animated: r.certainty_level === 'DISPUTED',
    style: {
      stroke: r.relationship_type === 'SPOUSE' ? '#B99750' : '#711D24',
      strokeWidth: 2,
      strokeDasharray: r.certainty_level === 'PROBABLE' ? '5 4' : undefined,
    },
  }));

  return { nodes, edges };
}

export function FamilyTreeExplorer({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { locale, t } = useLocale();
  const [ancestors, setAncestors] = useState<AncestorNode[]>([]);
  const [relationships, setRelationships] = useState<FamilyRelationshipEdge[]>([]);
  const [selected, setSelected] = useState<AncestorNode | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<AncestorNode[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCorrection, setShowCorrection] = useState(false);
  const [corrReason, setCorrReason] = useState('');
  const [corrSource, setCorrSource] = useState('');
  const [corrFeedback, setCorrFeedback] = useState<string | null>(null);

  const loadSubtree = useCallback(async (rootId?: string) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ depth: '2' });
      if (rootId) qs.set('rootId', rootId);
      const res = await fetch(`/api/genealogy/subtree?${qs.toString()}`);
      const json = await res.json();
      setAncestors(json.nodes ?? []);
      setRelationships(json.edges ?? []);
      if (json.nodes?.length > 0) {
        const match = rootId
          ? json.nodes.find((n: AncestorNode) => n.id === rootId)
          : json.nodes[0];
        if (match) setSelected(match);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubtree();
  }, [loadSubtree]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const res = await fetch(
      `/api/genealogy/search?q=${encodeURIComponent(searchQuery.trim())}`
    );
    const json = await res.json();
    setSearchResults(json.results ?? []);
  }

  async function submitCorrection(e: React.FormEvent) {
    e.preventDefault();
    setCorrFeedback(null);
    const res = await fetch('/api/genealogy/changes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_ancestor_id: selected?.id ?? null,
        request_type: selected ? 'EDIT_PERSON' : 'ADD_PERSON',
        proposed_payload: { note: corrReason },
        reason: corrReason,
        source_reference: corrSource,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setCorrFeedback('Correction request submitted for Genealogy Officer review.');
      setCorrReason('');
      setCorrSource('');
    } else {
      setCorrFeedback(json.error || 'Failed to submit request');
    }
  }

  const { nodes, edges } = buildFlowLayout(
    ancestors,
    relationships,
    selected?.id ?? null,
    locale
  );

  return (
    <div className="space-y-6">
      <Alert variant="info" className="flex items-center gap-2">
        <Shield className="h-4 w-4 shrink-0 text-heritage-red" />
        <span>{t.genealogy.privacyBanner}</span>
      </Alert>

      {/* Search & Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2 min-w-[260px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-heritage-charcoal-muted" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.genealogy.searchPlaceholder}
              className="pl-9"
            />
          </div>
          <Button type="submit">{t.common.search}</Button>
        </form>
        <Button type="button" variant="outline" onClick={() => loadSubtree()}>
          <GitBranch className="h-4 w-4" />
          Reset Root Subtree
        </Button>
      </div>

      {searchResults.length > 0 && (
        <Card>
          <CardHeader className="py-3">
            <CardTitle className="text-sm">Search Matches ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {searchResults.map((r) => (
              <Button
                key={r.id}
                size="sm"
                variant="outline"
                onClick={() => {
                  loadSubtree(r.id);
                  setSearchResults([]);
                }}
              >
                {pickLocalized(r as unknown as Record<string, unknown>, 'name', locale)}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive React Flow Canvas */}
        <div className="h-[540px] overflow-hidden rounded-xl border border-heritage-gold/50 bg-white shadow-card lg:col-span-8">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-heritage-charcoal-muted">
              {t.common.loading}
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              fitView
              onNodeClick={(_, node) => {
                const found = ancestors.find((a) => a.id === node.id);
                if (found) setSelected(found);
              }}
            >
              <Background color="#B99750" gap={24} size={1} />
              <Controls />
              <MiniMap nodeColor="#711D24" />
            </ReactFlow>
          )}
        </div>

        {/* Selected Individual Detail Drawer */}
        <Card className="h-fit lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg text-heritage-red">
              {selected
                ? pickLocalized(
                    selected as unknown as Record<string, unknown>,
                    'name',
                    locale
                  )
                : 'Select a Person'}
            </CardTitle>
            {selected?.name_zh && (
              <CardDescription>{selected.name_zh}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {selected ? (
              <>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="gold">{selected.verification_status}</Badge>
                  <Badge variant="outline">{selected.privacy_level}</Badge>
                  {selected.is_unknown_placeholder && (
                    <Badge variant="warning">{t.genealogy.unknownAncestor}</Badge>
                  )}
                  {selected.has_conflicting_records && (
                    <Badge variant="destructive">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      {t.genealogy.conflictFlag}
                    </Badge>
                  )}
                </div>

                <div className="space-y-1 text-xs text-heritage-charcoal-muted">
                  {selected.origin_province_zh && (
                    <p>Origin: {selected.origin_province_zh}</p>
                  )}
                  {(selected.birth_year || selected.death_year) && (
                    <p>
                      Lifespan: {selected.birth_year ?? '?'} —{' '}
                      {selected.is_living ? 'Living' : selected.death_year ?? '?'}
                    </p>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-heritage-charcoal">
                  {pickLocalized(
                    selected as unknown as Record<string, unknown>,
                    'biography',
                    locale
                  ) || selected.historical_notes || '-'}
                </p>

                {selected.conflict_notes && (
                  <Alert variant="warning" className="text-xs">
                    {selected.conflict_notes}
                  </Alert>
                )}

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => loadSubtree(selected.id)}
                  >
                    <Expand className="h-4 w-4" />
                    {t.genealogy.expandBranch}
                  </Button>

                  {isAuthenticated && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowCorrection((p) => !p)}
                    >
                      <FileEdit className="h-4 w-4" />
                      {t.genealogy.reportCorrection}
                    </Button>
                  )}
                </div>

                {showCorrection && isAuthenticated && (
                  <form
                    onSubmit={submitCorrection}
                    className="space-y-3 border-t border-heritage-gold/30 pt-3"
                  >
                    {corrFeedback && <Alert variant="info">{corrFeedback}</Alert>}
                    <div className="space-y-1">
                      <Label>Proposed Correction / Addition *</Label>
                      <Textarea
                        required
                        value={corrReason}
                        onChange={(e) => setCorrReason(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Historical Source / Citation</Label>
                      <Input
                        value={corrSource}
                        onChange={(e) => setCorrSource(e.target.value)}
                      />
                    </div>
                    <Button type="submit" size="sm" className="w-full">
                      {t.common.submit}
                    </Button>
                  </form>
                )}
              </>
            ) : (
              <p className="text-xs text-heritage-charcoal-muted">
                Click any node in the family tree to inspect lineage records and citations.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
