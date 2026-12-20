'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Alert } from '@/components/ui/alert';

export function EventRegisterButton({
  eventId,
  isAuthenticated,
  alreadyRegistered,
  isClosed,
}: {
  eventId: string;
  isAuthenticated: boolean;
  alreadyRegistered: boolean;
  isClosed: boolean;
}) {
  const router = useRouter();
  const [guestCount, setGuestCount] = useState(0);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  if (!isAuthenticated) {
    return (
      <Button asChild className="w-full">
        <Link href="/member/login">Sign in to Register</Link>
      </Button>
    );
  }

  if (alreadyRegistered) {
    return (
      <Alert variant="success" className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>You are registered for this event.</span>
      </Alert>
    );
  }

  if (isClosed) {
    return <Alert variant="warning">Registration for this event is closed.</Alert>;
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guest_count: guestCount, notes }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: 'error', text: json.error || 'Registration failed' });
      } else {
        setMessage({
          type: 'success',
          text: `Registration confirmed (${json.status}).`,
        });
        router.refresh();
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleRegister} className="space-y-3">
      {message && (
        <Alert variant={message.type === 'success' ? 'success' : 'error'}>
          {message.text}
        </Alert>
      )}
      <div className="space-y-1">
        <Label htmlFor="guest_count">Additional Guests (0–5)</Label>
        <Input
          id="guest_count"
          type="number"
          min={0}
          max={5}
          value={guestCount}
          onChange={(e) => setGuestCount(Number(e.target.value) || 0)}
        />
      </div>
      <div className="space-y-1">
        <Label htmlFor="reg_notes">Notes (Optional)</Label>
        <Input
          id="reg_notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Dietary or accessibility notes"
        />
      </div>
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Submitting...' : 'Confirm Event Registration'}
      </Button>
    </form>
  );
}
