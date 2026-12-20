'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminErrorBoundary({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const isForbidden = error.message === 'FORBIDDEN' || error.message === 'UNAUTHORIZED';

  return (
    <Card className="mx-auto max-w-lg border-heritage-red/30">
      <CardHeader>
        <div className="flex items-center gap-2 text-heritage-red">
          <ShieldAlert className="h-5 w-5" />
          <CardTitle>
            {isForbidden ? 'Permission Denied' : 'Administration Error'}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 text-sm text-heritage-charcoal-muted">
        <p>
          {isForbidden
            ? 'Your current role does not include permission to access this administration module.'
            : error.message || 'An unexpected error occurred.'}
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => reset()}>
            Retry
          </Button>
          <Button asChild>
            <Link href="/admin">Back to Dashboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
