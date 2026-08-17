'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getLeads } from '@/services/admin.service';
import type { Lead } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

/**
 * Leads page — displays all submitted estimates as a responsive table.
 * Sorted newest first (the API returns them in this order).
 */
export default function AdminLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getLeads()
      .then(setLeads)
      .catch((err) => setError(err.message ?? 'Failed to load leads'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-slate-500">
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading leads…
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Leads</h1>
        <p className="text-slate-500 text-sm mt-1">
          {leads.length} total submissions, sorted newest first.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 text-sm mb-6">
          {error}
        </div>
      )}

      {/* Empty state */}
      {!error && leads.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="text-lg font-semibold text-slate-700 mb-1">No leads yet</h3>
          <p className="text-slate-500 text-sm">
            When homeowners complete the estimator, their contact info and estimate will appear here.
          </p>
          <Link
            href="/estimator"
            className="inline-block mt-4 text-blue-600 text-sm hover:underline"
          >
            Preview the estimator →
          </Link>
        </div>
      )}

      {/* Leads table */}
      {leads.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Name</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Contact</th>
                  <th className="text-left px-6 py-3 font-medium text-slate-600">Submitted</th>
                  <th className="text-right px-6 py-3 font-medium text-slate-600">Estimate Range</th>
                  <th className="text-right px-6 py-3 font-medium text-slate-600">Config v</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{lead.name}</td>
                    <td className="px-6 py-4">
                      <div className="text-slate-700">{lead.phone}</div>
                      <div className="text-slate-400 text-xs">{lead.email}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-xs">
                      {formatDate(lead.captured_at)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(lead.estimate_low, lead.currency)}
                      </span>
                      <span className="text-slate-400 mx-1">–</span>
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(lead.estimate_high, lead.currency)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                        v{lead.config_version}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/leads/${lead._id}`}
                        id={`view-lead-${lead._id}`}
                        className="text-blue-600 hover:underline text-xs font-medium"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
