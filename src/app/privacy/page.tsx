import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { SectionHeader } from '@/components/heritage/SectionHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getServerLocale } from '@/i18n/server';

export default function PrivacyPolicyPage() {
  const locale = getServerLocale();

  return (
    <PublicShell>
      <div className="container max-w-4xl space-y-8 py-12">
        <SectionHeader
          eyebrow="PDPA Compliance"
          title={
            locale === 'zh'
              ? '個人資料保護政策 (PDPA)'
              : locale === 'en'
              ? 'Personal Data Protection Policy (PDPA)'
              : 'นโยบายการคุ้มครองข้อมูลส่วนบุคคล (PDPA)'
          }
        />

        <Card className="heritage-frame">
          <CardHeader>
            <div className="flex items-center gap-2 text-heritage-red">
              <ShieldCheck className="h-5 w-5" />
              <CardTitle>Thailand Personal Data Protection Act (B.E. 2562)</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 text-sm leading-relaxed text-heritage-charcoal">
            <section className="space-y-1">
              <h3 className="font-semibold text-heritage-red">1. Data Minimization & Purpose Limitation</h3>
              <p>
                สมาคมตระกูลลิ้มแห่งประเทศไทยจัดเก็บข้อมูลส่วนบุคคลเฉพาะที่จำเป็นต่อการทะเบียนสมาชิก
                การออกบัตรสมาชิกดิจิทัล การจัดกิจกรรม การพิจารณามอบทุนการศึกษา และการสืบสานพงศาวดารตระกูลเท่านั้น
              </p>
            </section>
            <section className="space-y-1">
              <h3 className="font-semibold text-heritage-red">2. Living Members & Minors Protection</h3>
              <p>
                ข้อมูลของสมาชิกที่ยังมีชีวิตและเยาวชนจะไม่ถูกเปิดเผยต่อสาธารณะ
                และไม่สามารถเข้าถึงข้อมูลส่วนบุคคลผ่าน URL สาธารณะหรือรหัส QR ของบัตรสมาชิกดิจิทัลได้
              </p>
            </section>
            <section className="space-y-1">
              <h3 className="font-semibold text-heritage-red">3. Member Rights (Access, Correction, Export)</h3>
              <p>
                สมาชิกมีสิทธิตรวจสอบ แก้ไขข้อมูลติดต่อ ยื่นคำขอแก้ไขข้อมูลสำคัญ
                และดาวน์โหลดสำเนาข้อมูลส่วนบุคคลของตนเองได้จากหน้าพอร์ทัลสมาชิก (/member/dashboard)
              </p>
            </section>
            <section className="space-y-1">
              <h3 className="font-semibold text-heritage-red">4. Retention & Security Controls</h3>
              <p>
                ระบบควบคุมการเข้าถึงด้วย Role-Based Access Control (RBAC), Row Level Security (RLS),
                การบันทึกประวัติการใช้งาน (Audit Logs) และพื้นที่จัดเก็บเอกสารแบบส่วนตัว (Private Storage Buckets)
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </PublicShell>
  );
}
