'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label, Textarea } from '@/components/ui/input';

export function SettingsAdminClient({
  rows,
}: {
  rows: Array<{
    key: string;
    value_th: string | null;
    value_zh: string | null;
    value_en: string | null;
  }>;
}) {
  const router = useRouter();
  const [values, setValues] = useState(rows);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveRow(row: (typeof rows)[number]) {
    setMsg(null);
    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entity: 'site_settings',
        data: row,
      }),
    });
    setMsg(res.ok ? `Saved setting: ${row.key}` : 'Save failed');
    if (res.ok) router.refresh();
  }

  return (
    <div className="space-y-4">
      {msg && <Alert variant="info">{msg}</Alert>}
      {values.map((row, idx) => (
        <Card key={row.key}>
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm text-heritage-red">{row.key}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <Label>Thai (TH)</Label>
                <Textarea
                  value={row.value_th ?? ''}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = { ...copy[idx], value_th: e.target.value };
                    setValues(copy);
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label>Chinese (ZH)</Label>
                <Textarea
                  value={row.value_zh ?? ''}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = { ...copy[idx], value_zh: e.target.value };
                    setValues(copy);
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label>English (EN)</Label>
                <Textarea
                  value={row.value_en ?? ''}
                  onChange={(e) => {
                    const copy = [...values];
                    copy[idx] = { ...copy[idx], value_en: e.target.value };
                    setValues(copy);
                  }}
                />
              </div>
            </div>
            <Button type="button" size="sm" onClick={() => saveRow(row)}>
              <Save className="h-3.5 w-3.5" />
              Save {row.key}
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
