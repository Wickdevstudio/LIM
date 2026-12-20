'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default function ForgotPasswordPage() {
  const { t } = useLocale();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError(t.errors.notConfigured);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/member/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        { redirectTo }
      );
      if (resetError) {
        setError(resetError.message);
      } else {
        setSent(true);
      }
    } catch {
      setError(t.errors.generic);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="heritage-lattice-bg flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="heritage-frame w-full max-w-md">
        <CardHeader className="items-center text-center">
          <Link href="/">
            <AssociationLogo size={56} />
          </Link>
          <CardTitle className="pt-2 text-2xl text-heritage-red">
            {t.auth.forgotTitle}
          </CardTitle>
          <CardDescription>{t.auth.forgotSubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <Alert variant="error">{error}</Alert>}
          {sent ? (
            <Alert variant="success">
              If an account exists for {email}, a password recovery link has been sent. Please check your inbox.
            </Alert>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t.auth.email}</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                <Mail className="h-4 w-4" />
                {t.auth.sendResetLink}
              </Button>
            </form>
          )}

          <div className="text-center text-xs">
            <Link href="/member/login" className="text-heritage-red hover:underline">
              {t.common.back} — {t.nav.login}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
