'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AdminCharts({
  branchStats,
}: {
  branchStats: Array<{ name: string; members: number }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base text-heritage-red">
          Members by Family Branch
        </CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        {branchStats.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-heritage-charcoal-muted">
            No branch membership data yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={branchStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DCCB" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="members" fill="#711D24" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
