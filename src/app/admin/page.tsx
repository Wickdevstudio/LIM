import React from 'react';
import { Calendar, ClipboardCheck, Megaphone, ShieldCheck, Users } from 'lucide-react';
import { AdminCharts } from '@/components/admin/AdminCharts';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAuthContext, getScopedBranchIds } from '@/lib/auth/rbac';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const ctx = await getAuthContext();
  const supabase = createServerSupabaseClient();
  const scopedBranches = getScopedBranchIds(ctx);

  let totalMembers = 0;
  let activeMembers = 0;
  let pendingApps = 0;
  let totalEvents = 0;
  let branchStats: Array<{ name: string; members: number }> = [];
  let recentLogs: Array<{
    id: string;
    action: string;
    entity_type: string;
    created_at: string;
  }> = [];
  let announcements: Array<{ id: string; title_th: string; priority: string }> = [];

  if (supabase) {
    let mTotalQ = supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null);
    let mActiveQ = supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .eq('status', 'ACTIVE');
    let appQ = supabase
      .from('membership_applications')
      .select('id', { count: 'exact', head: true })
      .in('status', ['SUBMITTED', 'UNDER_REVIEW']);
    let evQ = supabase
      .from('events')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null);

    if (scopedBranches !== null && scopedBranches.length > 0) {
      mTotalQ = mTotalQ.in('branch_id', scopedBranches);
      mActiveQ = mActiveQ.in('branch_id', scopedBranches);
      appQ = appQ.in('branch_id', scopedBranches);
      evQ = evQ.in('branch_id', scopedBranches);
    }

    const [
      { count: cTotal },
      { count: cActive },
      { count: cPending },
      { count: cEvents },
      { data: branches },
      { data: logs },
      { data: anns },
    ] = await Promise.all([
      mTotalQ,
      mActiveQ,
      appQ,
      evQ,
      supabase
        .from('family_branches')
        .select('id, code, name_th')
        .is('deleted_at', null)
        .limit(10),
      supabase
        .from('audit_logs')
        .select('id, action, entity_type, created_at')
        .order('created_at', { ascending: false })
        .limit(8),
      supabase
        .from('announcements')
        .select('id, title_th, priority')
        .eq('status', 'PUBLISHED')
        .is('deleted_at', null)
        .order('published_at', { ascending: false })
        .limit(4),
    ]);

    totalMembers = cTotal ?? 0;
    activeMembers = cActive ?? 0;
    pendingApps = cPending ?? 0;
    totalEvents = cEvents ?? 0;
    recentLogs = logs ?? [];
    announcements = anns ?? [];

    if (branches && branches.length > 0) {
      const counts = await Promise.all(
        branches.map(async (b) => {
          const { count } = await supabase
            .from('members')
            .select('id', { count: 'exact', head: true })
            .eq('branch_id', b.id)
            .is('deleted_at', null);
          return { name: b.code, members: count ?? 0 };
        })
      );
      branchStats = counts;
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-heritage-red">
          Executive Dashboard
        </h1>
        <p className="text-sm text-heritage-charcoal-muted">
          Live operational metrics scoped to your authorized role and branch permissions.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-heritage-charcoal-muted">
              Total Members
            </CardTitle>
            <Users className="h-4 w-4 text-heritage-red" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-heritage-charcoal">{totalMembers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-heritage-charcoal-muted">
              Active Members
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-emerald-700">{activeMembers}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-heritage-charcoal-muted">
              Pending Applications
            </CardTitle>
            <ClipboardCheck className="h-4 w-4 text-amber-700" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-700">{pendingApps}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-heritage-charcoal-muted">
              Association Events
            </CardTitle>
            <Calendar className="h-4 w-4 text-heritage-gold-dark" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-heritage-charcoal">{totalEvents}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AdminCharts branchStats={branchStats} />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base text-heritage-red">
                Recent Audit Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {recentLogs.length === 0 ? (
                <p className="text-heritage-charcoal-muted">No recent audit logs.</p>
              ) : (
                recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between border-b border-heritage-gold/20 pb-2"
                  >
                    <div>
                      <p className="font-semibold text-heritage-charcoal">{log.action}</p>
                      <p className="text-heritage-charcoal-muted">{log.entity_type}</p>
                    </div>
                    <span className="text-[11px] text-heritage-charcoal-muted">
                      {new Date(log.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-heritage-red">
                <Megaphone className="h-4 w-4" />
                <CardTitle className="text-base">Active Announcements</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {announcements.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-2">
                  <span className="truncate">{a.title_th}</span>
                  <Badge variant="gold">{a.priority}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
