'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, FileWarning, XCircle } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { MembershipApplication } from '@/types/domain';

export function ApplicationsReviewClient({
  applications,
}: {
  applications: MembershipApplication[];
}) {
  const router = useRouter();
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleReview(
    id: string,
    decision: 'UNDER_REVIEW' | 'NEEDS_CORRECTION' | 'APPROVED' | 'REJECTED'
  ) {
    setBusyId(id);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/applications/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: notesById[id] || '',
          membership_type: 'ORDINARY',
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(`Error: ${json.error || 'Action failed'}`);
      } else {
        setFeedback(
          json.memberCode
            ? `Approved! Issued Member ID: ${json.memberCode}`
            : `Updated status to ${decision}`
        );
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && <Alert variant="info">{feedback}</Alert>}

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-heritage-charcoal-muted">
            No membership applications in this queue.
          </CardContent>
        </Card>
      ) : (
        applications.map((app) => (
          <Card key={app.id}>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle className="text-lg text-heritage-red">
                    {app.thai_first_name} {app.thai_last_name}
                    {app.chinese_name ? ` (${app.chinese_name})` : ''}
                  </CardTitle>
                  <CardDescription>
                    {app.email} • {app.phone} • {app.province}
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    app.status === 'APPROVED'
                      ? 'success'
                      : app.status === 'REJECTED'
                      ? 'destructive'
                      : 'gold'
                  }
                >
                  {app.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="grid gap-2 rounded-md bg-heritage-ivory/60 p-3 sm:grid-cols-2">
                <p>Address: {app.address_line}</p>
                <p>Father: {app.father_name || '-'} | Mother: {app.mother_name || '-'}</p>
                <p>Ancestral Origin: {app.ancestral_origin || '-'}</p>
                <p>Notes: {app.relationship_notes || '-'}</p>
              </div>

              {app.status !== 'APPROVED' && app.status !== 'REJECTED' && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Input
                    placeholder="Review / correction / rejection reason..."
                    value={notesById[app.id] ?? ''}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [app.id]: e.target.value }))
                    }
                    className="max-w-md text-xs"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === app.id}
                    onClick={() => handleReview(app.id, 'UNDER_REVIEW')}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Under Review
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busyId === app.id}
                    onClick={() => handleReview(app.id, 'NEEDS_CORRECTION')}
                  >
                    <FileWarning className="h-3.5 w-3.5" />
                    Request Correction
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={busyId === app.id}
                    onClick={() => handleReview(app.id, 'APPROVED')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve & Issue ID
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={busyId === app.id}
                    onClick={() => handleReview(app.id, 'REJECTED')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
