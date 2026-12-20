'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

function LoginFormInner() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/member/dashboard';
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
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
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const safeNext =
        nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : '/member/dashboard';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError(t.errors.generic);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="heritage-frame w-full max-w-md">
      <CardHeader className="items-center text-center">
        <Link href="/">
          <AssociationLogo size={56} />
        </Link>
        <CardTitle className="pt-2 text-2xl text-heritage-red">
          {t.auth.loginTitle}
        </CardTitle>
        <CardDescription>{t.auth.loginSubtitle}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured && <Alert variant="warning">{t.errors.notConfigured}</Alert>}
        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">{t.auth.email}</Label>
            <Input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t.auth.password}</Label>
              <Link
                href="/member/forgot-password"
                className="text-xs text-heritage-red hover:underline"
              >
                {t.auth.forgotLink}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            <LogIn className="h-4 w-4" />
            {loading ? t.common.loading : t.nav.login}
          </Button>
        </form>

        <div className="border-t border-heritage-gold/25 pt-4 text-center text-xs text-heritage-charcoal-muted">
          <span>{t.auth.rememberAccount} </span>
          <Link
            href="/member/register"
            className="font-semibold text-heritage-red hover:underline"
          >
            {t.nav.register}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MemberLoginPage() {
  return (
    <div className="heritage-lattice-bg flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-heritage-charcoal-muted">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
