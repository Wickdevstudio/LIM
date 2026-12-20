'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';

export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'datetime-local' | 'number' | 'checkbox';
  required?: boolean;
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
  defaultValue?: string;
}

export function AdminCrudPanel({
  entity,
  title,
  subtitle,
  fields,
  records,
  statusActions,
}: {
  entity: string;
  title: string;
  subtitle: string;
  fields: FieldDef[];
  records: Array<Record<string, unknown>>;
  statusActions?: Array<{ status: string; label: string }>;
}) {
  const router = useRouter();
  const initialValues = Object.fromEntries(
    fields.map((f) => [f.name, f.defaultValue ?? (f.type === 'checkbox' ? false : '')])
  );
  const [formState, setFormState] = useState<Record<string, unknown>>(initialValues);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const val = formState[f.name];
      if (f.type === 'number') {
        payload[f.name] = val === '' || val === null ? null : Number(val);
      } else if (f.type === 'datetime-local') {
        payload[f.name] = val ? new Date(String(val)).toISOString() : null;
      } else {
        payload[f.name] = val === '' ? null : val;
      }
    }

    if (payload.status === 'PUBLISHED' && !payload.published_at) {
      payload.published_at = new Date().toISOString();
    }

    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity, data: payload }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(`Error: ${json.error || 'Failed to save'}`);
      } else {
        setFeedback('Record saved successfully.');
        setFormState(initialValues);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(id: string, nextStatus: string) {
    const patch: Record<string, unknown> = { status: nextStatus };
    if (nextStatus === 'PUBLISHED') {
      patch.published_at = new Date().toISOString();
    }
    await fetch('/api/admin/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, id, data: patch }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">{title}</h1>
        <p className="text-sm text-heritage-charcoal-muted">{subtitle}</p>
      </div>

      {feedback && <Alert variant="info">{feedback}</Alert>}

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">Create New Record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div
                key={f.name}
                className={f.type === 'textarea' ? 'space-y-1 sm:col-span-2' : 'space-y-1'}
              >
                {f.type === 'checkbox' ? (
                  <label className="flex items-center gap-2 pt-5 text-sm">
                    <input
                      type="checkbox"
                      checked={Boolean(formState[f.name])}
                      onChange={(e) =>
                        setFormState((p) => ({ ...p, [f.name]: e.target.checked }))
                      }
                    />
                    <span>{f.label}</span>
                  </label>
                ) : (
                  <>
                    <Label>{f.label}</Label>
                    {f.type === 'textarea' ? (
                      <Textarea
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(formState[f.name] ?? '')}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [f.name]: e.target.value }))
                        }
                      />
                    ) : f.type === 'select' ? (
                      <select
                        required={f.required}
                        value={String(formState[f.name] ?? '')}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [f.name]: e.target.value }))
                        }
                        className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
                      >
                        <option value="">-- Select --</option>
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Input
                        type={f.type}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(formState[f.name] ?? '')}
                        onChange={(e) =>
                          setFormState((p) => ({ ...p, [f.name]: e.target.value }))
                        }
                      />
                    )}
                  </>
                )}
              </div>
            ))}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={busy}>
                <Plus className="h-4 w-4" />
                {busy ? 'Saving...' : 'Create Record'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base text-heritage-red">
            Existing Records ({records.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-heritage-gold/20 p-0">
          {records.length === 0 ? (
            <p className="p-6 text-sm text-heritage-charcoal-muted">No records yet.</p>
          ) : (
            records.map((rec) => {
              const id = String(rec.id ?? rec.key ?? '');
              const label = String(
                rec.title_th ?? rec.name_th ?? rec.full_name_th ?? rec.translation_key ?? id
              );
              const status = rec.status ? String(rec.status) : null;
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-heritage-charcoal">{label}</p>
                    <p className="text-xs text-heritage-charcoal-muted">
                      {String(rec.slug ?? rec.code ?? rec.academic_year ?? '')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {status && <Badge variant="gold">{status}</Badge>}
                    {statusActions?.map((act) => (
                      <Button
                        key={act.status}
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => changeStatus(id, act.status)}
                      >
                        {act.label}
                      </Button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
