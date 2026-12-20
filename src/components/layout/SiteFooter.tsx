'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, Mail, MapPin, Shield } from 'lucide-react';
import { AssociationLogo } from '@/components/heritage/AssociationLogo';
import { useLocale } from '@/components/providers/LocaleProvider';

export function SiteFooter() {
  const { t, locale } = useLocale();

  const address =
    locale === 'zh'
      ? '泰國曼谷空訕縣邦蘭普朗區乍能那空路1100號 (10600)'
      : locale === 'en'
      ? '1100 Charoen Nakhon Rd, Bang Lamphu Lang, Khlong San, Bangkok 10600'
      : '1100 ถนนเจริญนคร แขวงบางลำภูล่าง เขตคลองสาน กรุงเทพมหานคร 10600';

  const hours =
    locale === 'zh'
      ? '星期一至星期六 09:00 – 18:00'
      : locale === 'en'
      ? 'Mon – Sat, 09:00 – 18:00'
      : 'จันทร์ – เสาร์ 09:00 – 18:00 น.';

  return (
    <footer className="no-print border-t-4 border-heritage-gold bg-heritage-charcoal text-heritage-ivory">
      <div className="container py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <AssociationLogo size={46} />
              <div>
                <h3 className="font-serif text-base font-bold text-white">
                  {t.meta.siteName}
                </h3>
                <p className="text-xs text-heritage-gold-light">
                  {t.meta.chineseName}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-heritage-ivory/80">
              {t.meta.tagline}
            </p>
            <div className="inline-flex items-center gap-1.5 rounded border border-heritage-gold/40 px-2.5 py-1 text-[11px] text-heritage-gold-light">
              <Shield className="h-3.5 w-3.5" />
              <span>{t.common.pdpaNotice}</span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 font-serif text-sm font-semibold text-heritage-gold-light">
              {t.nav.about}
            </h4>
            <ul className="space-y-2 text-xs text-heritage-ivory/80">
              <li>
                <Link href="/about" className="hover:text-heritage-gold-light">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/committee" className="hover:text-heritage-gold-light">
                  {t.nav.committee}
                </Link>
              </li>
              <li>
                <Link href="/branches" className="hover:text-heritage-gold-light">
                  {t.nav.branches}
                </Link>
              </li>
              <li>
                <Link href="/genealogy" className="hover:text-heritage-gold-light">
                  {t.nav.genealogy}
                </Link>
              </li>
              <li>
                <Link href="/archive" className="hover:text-heritage-gold-light">
                  {t.nav.archive}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-serif text-sm font-semibold text-heritage-gold-light">
              {t.nav.memberPortal}
            </h4>
            <ul className="space-y-2 text-xs text-heritage-ivory/80">
              <li>
                <Link href="/member/register" className="hover:text-heritage-gold-light">
                  {t.nav.register}
                </Link>
              </li>
              <li>
                <Link href="/member/login" className="hover:text-heritage-gold-light">
                  {t.nav.login}
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-heritage-gold-light">
                  {t.nav.events}
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:text-heritage-gold-light">
                  {t.nav.scholarships}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-heritage-gold-light">
                  PDPA Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-serif text-sm font-semibold text-heritage-gold-light">
              {t.nav.contact}
            </h4>
            <div className="flex items-start gap-2 text-xs text-heritage-ivory/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-heritage-gold" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-heritage-ivory/80">
              <Clock className="h-4 w-4 shrink-0 text-heritage-gold" />
              <span>{hours}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-heritage-ivory/80">
              <Mail className="h-4 w-4 shrink-0 text-heritage-gold" />
              <span>info@lim.or.th</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-heritage-ivory/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {t.meta.siteName} ({t.meta.chineseName}).
          </p>
          <p>{t.common.established}</p>
        </div>
      </div>
    </footer>
  );
}
