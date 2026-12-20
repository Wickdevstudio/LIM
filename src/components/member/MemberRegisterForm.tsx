'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';
import { pickLocalized } from '@/i18n';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { membershipApplicationSchema } from '@/lib/validators/schemas';
import type { FamilyBranch } from '@/types/domain';
import { z } from 'zod';

type FormValues = z.infer<typeof membershipApplicationSchema>;

export function MemberRegisterForm({
  branches,
  generations,
  existingEmail,
  isAuthenticated,
}: {
  branches: FamilyBranch[];
  generations: Array<{ id: string; generation_number: number; title_th: string }>;
  existingEmail: string | null;
  isAuthenticated: boolean;
}) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(membershipApplicationSchema),
    defaultValues: {
      email: existingEmail ?? '',
      thai_last_name: '',
      action: 'SUBMITTED',
      pdpa_consent: false as unknown as true,
    },
  });

  const translateErr = (msg?: string) => {
    if (!msg) return null;
    if (msg === 'validation.required') return t.validation.required;
    if (msg === 'validation.invalidEmail') return t.validation.invalidEmail;
    if (msg === 'validation.invalidPhone') return t.validation.invalidPhone;
    if (msg === 'validation.consentRequired') return t.validation.consentRequired;
    return msg;
  };

  async function onSubmit(values: FormValues) {
    if (!configured) {
      setServerError(t.errors.notConfigured);
      return;
    }

    setServerError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const supabase = createClient();

      if (!isAuthenticated) {
        if (password.length < 8) {
          setServerError(t.validation.minPassword);
          setSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setServerError(t.validation.passwordMismatch);
          setSubmitting(false);
          return;
        }

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: values.email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/member/dashboard`,
            data: {
              display_name: `${values.thai_first_name} ${values.thai_last_name}`.trim(),
              preferred_locale: locale,
            },
          },
        });

        if (signUpError) {
          setServerError(signUpError.message);
          setSubmitting(false);
          return;
        }

        // If email confirmation is required, signUpData.session may be null
        if (!signUpData.session) {
          setSuccessMsg(
            'Account created! Please check your email to verify your address, then sign in to complete/submit your membership application.'
          );
          setSubmitting(false);
          return;
        }
      }

      const res = await fetch('/api/member/application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();

      if (!res.ok) {
        setServerError(json.error || t.errors.generic);
        setSubmitting(false);
        return;
      }

      setSuccessMsg(
        values.action === 'DRAFT'
          ? 'Application saved as Draft.'
          : 'Application submitted for Registrar review! Redirecting to Member Portal...'
      );
      setTimeout(() => {
        router.push('/member/dashboard');
        router.refresh();
      }, 1000);
    } catch {
      setServerError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {!configured && <Alert variant="warning">{t.errors.notConfigured}</Alert>}
      {serverError && <Alert variant="error">{serverError}</Alert>}
      {successMsg && (
        <Alert variant="success" className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </Alert>
      )}

      {!isAuthenticated && (
        <Card className="heritage-frame">
          <CardHeader>
            <CardTitle className="text-heritage-red">1. Account Credentials</CardTitle>
            <CardDescription>
              Secured by Supabase Auth with email verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>{t.auth.email} *</Label>
              <Input type="email" {...register('email')} />
              {errors.email && (
                <p className="text-xs text-red-600">{translateErr(errors.email.message)}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>{t.auth.password} *</Label>
              <Input
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t.auth.confirmPassword} *</Label>
              <Input
                type="password"
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="heritage-frame">
        <CardHeader>
          <CardTitle className="text-heritage-red">
            2. Personal & Heritage Details
          </CardTitle>
          <CardDescription>
            Provide only essential information required for association membership governance.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Thai First Name *</Label>
            <Input {...register('thai_first_name')} />
            {errors.thai_first_name && (
              <p className="text-xs text-red-600">
                {translateErr(errors.thai_first_name.message)}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Thai Last Name *</Label>
            <Input {...register('thai_last_name')} />
            {errors.thai_last_name && (
              <p className="text-xs text-red-600">
                {translateErr(errors.thai_last_name.message)}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Chinese Name (中文姓名)</Label>
            <Input {...register('chinese_name')} placeholder="林..." />
          </div>
          <div className="space-y-1.5">
            <Label>Date of Birth</Label>
            <Input type="date" {...register('date_of_birth')} />
          </div>
          <div className="space-y-1.5">
            <Label>English First Name</Label>
            <Input {...register('english_first_name')} />
          </div>
          <div className="space-y-1.5">
            <Label>English Last Name</Label>
            <Input {...register('english_last_name')} />
          </div>
          <div className="space-y-1.5">
            <Label>Family Branch</Label>
            <select
              {...register('branch_id')}
              className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
            >
              <option value="">-- Select Branch --</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {pickLocalized(b as unknown as Record<string, unknown>, 'name', locale)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Generation (Optional)</Label>
            <select
              {...register('generation_id')}
              className="flex h-10 w-full rounded-md border border-heritage-gold/45 bg-white px-3 text-sm"
            >
              <option value="">-- Unknown / Not specified --</option>
              {generations.map((g) => (
                <option key={g.id} value={g.id}>
                  Gen {g.generation_number} — {g.title_th}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-heritage-red">3. Contact, Address & Lineage</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {isAuthenticated && (
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{t.auth.email} *</Label>
              <Input type="email" {...register('email')} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Phone Number *</Label>
            <Input {...register('phone')} placeholder="08x-xxx-xxxx" />
            {errors.phone && (
              <p className="text-xs text-red-600">{translateErr(errors.phone.message)}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>LINE ID (Optional)</Label>
            <Input {...register('line_id')} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address *</Label>
            <Input {...register('address_line')} />
            {errors.address_line && (
              <p className="text-xs text-red-600">
                {translateErr(errors.address_line.message)}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label>Province *</Label>
            <Input {...register('province')} />
          </div>
          <div className="space-y-1.5">
            <Label>Postal Code</Label>
            <Input {...register('postal_code')} />
          </div>
          <div className="space-y-1.5">
            <Label>Father&apos;s Name (Optional)</Label>
            <Input {...register('father_name')} />
          </div>
          <div className="space-y-1.5">
            <Label>Mother&apos;s Name (Optional)</Label>
            <Input {...register('mother_name')} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Ancestral Origin / Family Relationship Notes</Label>
            <Textarea
              {...register('relationship_notes')}
              placeholder="e.g. Ancestral hometown in Chaozhou / Fujian, or existing relative member reference"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-heritage-gold bg-heritage-ivory/60">
        <CardHeader>
          <div className="flex items-center gap-2 text-heritage-red">
            <ShieldCheck className="h-5 w-5" />
            <CardTitle className="text-base">PDPA Privacy Consent</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <label className="flex items-start gap-3 text-sm leading-relaxed">
            <input
              type="checkbox"
              {...register('pdpa_consent')}
              className="mt-1 h-4 w-4 rounded border-heritage-gold text-heritage-red"
            />
            <span>{t.membership.pdpaConsentLabel}</span>
          </label>
          {errors.pdpa_consent && (
            <p className="text-xs text-red-600">
              {translateErr(errors.pdpa_consent.message)}
            </p>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              type="submit"
              variant="outline"
              disabled={submitting}
              onClick={() => setValue('action', 'DRAFT')}
            >
              <FileText className="h-4 w-4" />
              Save Draft
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              onClick={() => setValue('action', 'SUBMITTED')}
            >
              {submitting ? t.common.loading : 'Submit Membership Application'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
