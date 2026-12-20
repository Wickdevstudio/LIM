'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { useLocale } from '@/components/providers/LocaleProvider';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const { t } = useLocale();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError(t.validation.minPassword);
      return;
    }
    if (password !== confirm) {
      setError(t.validation.passwordMismatch);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(updateErr.message);
      } else {
        router.push('/member/dashboard');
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
          <AssociationLogo size={56} />
          <CardTitle className="pt-2 text-2xl text-heritage-red">
            Set New Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && <Alert variant="error" className="mb-4">{error}</Alert>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>{t.auth.password}</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t.auth.confirmPassword}</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              <KeyRound className="h-4 w-4" />
              {t.common.save}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
