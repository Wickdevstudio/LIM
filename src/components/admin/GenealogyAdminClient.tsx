'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, GitBranch, Plus, X } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import type { AncestorNode, FamilyBranch } from '@/types/domain';

export function GenealogyAdminClient({
  ancestors,
  branches,
  changeRequests,
}: {
  ancestors: AncestorNode[];
  branches: FamilyBranch[];
  changeRequests: Array<{
    id: string;
    request_type: string;
    reason: string;
    source_reference: string | null;
    status: string;
    created_at: string;
  }>;
}) {
  const router = useRouter();
  const [nameTh, setNameTh] = useState('');
  const [nameZh, setNameZh] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [branchId, setBranchId] = useState('');
  const [privacy, setPrivacy] = useState<'PUBLIC' | 'MEMBER' | 'OFFICER' | 'ADMIN'>('MEMBER');
  const [isLiving, setIsLiving] = useState(false);
  const [isUnknown, setIsUnknown] = useState(false);
  const [hasConflict, setHasConflict] = useState(false);
  const [notes, setNotes] = useState('');

  const [personA, setPersonA] = useState('');
  const [personB, setPersonB] = useState('');
  const [relType, setRelType] = useState<'PARENT_CHILD' | 'SPOUSE' | 'ADOPTIVE_PARENT'>(
    'PARENT_CHILD'
  );
  const [certainty, setCertainty] = useState<'CONFIRMED' | 'PROBABLE' | 'DISPUTED'>(
    'CONFIRMED'
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  async function createAncestor(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch('/api/admin/genealogy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'ancestor',
        data: {
          name_th: nameTh,
          name_zh: nameZh || null,
          name_en: nameEn || null,
          branch_id: branchId || null,
          privacy_level: privacy,
          is_living: isLiving,
          is_unknown_placeholder: isUnknown,
          has_conflicting_records: hasConflict,
          historical_notes: notes || null,
        },
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setFeedback('Ancestor record created.');
      setNameTh('');
      setNameZh('');
      setNameEn('');
      setNotes('');
      router.refresh();
    } else {
      setFeedback(json.error || 'Failed to create record');
    }
  }

  async function linkRelationship(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch('/api/admin/genealogy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'relationship',
        data: {
          person_a_id: personA,
          person_b_id: personB,
          relationship_type: relType,
          certainty_level: certainty,
        },
      }),
    });
    const json = await res.json();
    setFeedback(res.ok ? 'Relationship linked.' : json.error || 'Failed to link');
    if (res.ok) router.refresh();
  }

  async function reviewChange(id: string, status: 'APPROVED' | 'REJECTED') {
    await fetch('/api/admin/genealogy', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback && <Alert variant="info">{feedback}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-heritage-red">
              Add Ancestor / Lineage Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createAncestor} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Thai Name *</Label>
                  <Input
                    required
                    value={nameTh}
                    onChange={(e) => setNameTh(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Chinese Name</Label>
                  <Input value={nameZh} onChange={(e) => setNameZh(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>English Name</Label>
                  <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label>Privacy Tier</Label>
                  <select
                    value={privacy}
                    onChange={(e) =>
                      setPrivacy(
                        e.target.value as 'PUBLIC' | 'MEMBER' | 'OFFICER' | 'ADMIN'
                      )
                    }
                    className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                  >
                    <option value="PUBLIC">PUBLIC (Deceased Historical)</option>
                    <option value="MEMBER">MEMBER</option>
                    <option value="OFFICER">OFFICER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Branch</Label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                >
                  <option value="">-- Global / Unassigned --</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name_th}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isLiving}
                    onChange={(e) => setIsLiving(e.target.checked)}
                  />
                  Living Individual
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={isUnknown}
                    onChange={(e) => setIsUnknown(e.target.checked)}
                  />
                  Unknown Ancestor Placeholder
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={hasConflict}
                    onChange={(e) => setHasConflict(e.target.checked)}
                  />
                  Conflicting Historical Records
                </label>
              </div>
              <div className="space-y-1">
                <Label>Historical Notes / Source</Label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                Add Lineage Node
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base text-heritage-red">
              Link Family Relationship
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={linkRelationship} className="space-y-3">
              <div className="space-y-1">
                <Label>Parent / Person A *</Label>
                <select
                  required
                  value={personA}
                  onChange={(e) => setPersonA(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                >
                  <option value="">-- Select Person A --</option>
                  {ancestors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name_th} {a.name_zh ? `(${a.name_zh})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Child / Spouse / Person B *</Label>
                <select
                  required
                  value={personB}
                  onChange={(e) => setPersonB(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                >
                  <option value="">-- Select Person B --</option>
                  {ancestors.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name_th} {a.name_zh ? `(${a.name_zh})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label>Relationship Type</Label>
                  <select
                    value={relType}
                    onChange={(e) =>
                      setRelType(
                        e.target.value as 'PARENT_CHILD' | 'SPOUSE' | 'ADOPTIVE_PARENT'
                      )
                    }
                    className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                  >
                    <option value="PARENT_CHILD">PARENT_CHILD</option>
                    <option value="SPOUSE">SPOUSE</option>
                    <option value="ADOPTIVE_PARENT">ADOPTIVE_PARENT</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Certainty</Label>
                  <select
                    value={certainty}
                    onChange={(e) =>
                      setCertainty(
                        e.target.value as 'CONFIRMED' | 'PROBABLE' | 'DISPUTED'
                      )
                    }
                    className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                  >
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PROBABLE">PROBABLE</option>
                    <option value="DISPUTED">DISPUTED</option>
                  </select>
                </div>
              </div>
              <Button type="submit" size="sm">
                <GitBranch className="h-4 w-4" />
                Link Relationship
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Pending Change Requests */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            Correction & Addition Requests ({changeRequests.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {changeRequests.length === 0 ? (
            <p className="text-heritage-charcoal-muted">No pending genealogy change requests.</p>
          ) : (
            changeRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-heritage-gold/25 p-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">{req.request_type}</Badge>
                    <Badge variant="outline">{req.status}</Badge>
                  </div>
                  <p className="font-medium">{req.reason}</p>
                  {req.source_reference && (
                    <p className="text-heritage-charcoal-muted">
                      Source: {req.source_reference}
                    </p>
                  )}
                </div>
                {req.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => reviewChange(req.id, 'APPROVED')}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => reviewChange(req.id, 'REJECTED')}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
