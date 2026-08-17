'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getLeads } from '@/services/admin.service';
import { getAdminConfig } from '@/services/admin.service';
import type { Lead, AdminConfig } from '@/types';
import { formatCurrency } from '@/lib/utils';

/**
 * Admin Dashboard — shows a summary view of leads and config status.
 */
export default function AdminDashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([getLeads(), getAdminConfig()])
      .then(([leadsData, configData]) => {
        setLeads(leadsData);
        setConfig(configData);
      })
      .catch(() => {
        // If unauthenticated, AdminLayout will redirect to /admin/login cleanly
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-slate-500">
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading dashboard…
      </div>
    );
  }

  const recentLeads = leads.slice(0, 5);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Overview of your estimator and leads
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-sm text-slate-500 mb-1">Total Leads</p>
          <p className="text-3xl font-bold text-slate-800">{leads.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-sm text-slate-500 mb-1">Config Version</p>
          <p className="text-3xl font-bold text-slate-800">v{config?.config_version ?? '—'}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <p className="text-sm text-slate-500 mb-1">Active Questions</p>
          <p className="text-3xl font-bold text-slate-800">
            {config?.questions.filter((q) => q.active).length ?? '—'}
          </p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        <Link
          href="/admin/config"
          className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <span className="text-2xl">⚙️</span>
          <div>
            <p className="font-semibold text-slate-800">Edit Configuration</p>
            <p className="text-sm text-slate-500">Update pricing, questions &amp; options</p>
          </div>
        </Link>
        <Link
          href="/admin/leads"
          className="flex items-center gap-4 bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-300 hover:shadow-sm transition-all"
        >
          <span className="text-2xl">👥</span>
          <div>
            <p className="font-semibold text-slate-800">View All Leads</p>
            <p className="text-sm text-slate-500">{leads.length} total submissions</p>
          </div>
        </Link>
      </div>

      {/* Recent leads */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent Leads</h2>
          <Link href="/admin/leads" className="text-sm text-blue-600 hover:underline">
            View all →
          </Link>
        </div>

        {recentLeads.length === 0 ? (
          <div className="px-6 py-10 text-center text-slate-400">
            <p className="text-lg mb-1">No leads yet</p>
            <p className="text-sm">When homeowners submit the estimator, they will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentLeads.map((lead) => (
              <div key={lead._id} className="px-6 py-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-800">{lead.name}</p>
                  <p className="text-sm text-slate-500">{lead.email}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-700">
                    {formatCurrency(lead.estimate_low, lead.currency)} –{' '}
                    {formatCurrency(lead.estimate_high, lead.currency)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(lead.captured_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
