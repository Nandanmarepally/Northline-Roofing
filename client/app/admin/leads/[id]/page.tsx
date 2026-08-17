'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getLeadById } from '@/services/admin.service';
import type { Lead } from '@/types';
import { formatCurrency, formatDate } from '@/lib/utils';

/**
 * Lead Detail Page — shows full breakdown of a single lead submission.
 * Displays:
 * - Contact info
 * - All submitted answers (key/value pairs)
 * - Estimate range
 * - Config version at time of submission
 */
export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.id as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!leadId) return;
    getLeadById(leadId)
      .then(setLead)
      .catch((err) => {
        if (err.status === 404) {
          setError('Lead not found.');
        } else {
          setError(err.message ?? 'Failed to load lead.');
        }
      })
      .finally(() => setIsLoading(false));
  }, [leadId]);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-slate-500">
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading lead…
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-6 text-sm">
          {error ?? 'Lead not found.'}
        </div>
        <Link href="/admin/leads" className="inline-block mt-4 text-blue-600 text-sm hover:underline">
          ← Back to leads
        </Link>
      </div>
    );
  }

  const answerEntries = Object.entries(lead.answers);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <Link href="/admin/leads" className="text-sm text-blue-600 hover:underline flex items-center gap-1 mb-6">
        ← Back to leads
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mb-6">Lead Detail</h1>

      {/* Contact Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Contact Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400">Name</p>
            <p className="font-medium text-slate-800">{lead.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Phone</p>
            <p className="font-medium text-slate-800">{lead.phone}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-slate-400">Email</p>
            <p className="font-medium text-slate-800">{lead.email}</p>
          </div>
        </div>
      </div>

      {/* Submitted Answers */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Submitted Answers</h2>
        {answerEntries.length === 0 ? (
          <p className="text-slate-400 text-sm">No answers recorded.</p>
        ) : (
          <dl className="space-y-3">
            {answerEntries.map(([key, value]) => (
              <div key={key} className="flex justify-between py-2 border-b border-slate-50 last:border-0">
                <dt className="text-sm font-mono text-slate-500">{key}</dt>
                <dd className="text-sm font-medium text-slate-800">{String(value)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Estimate */}
      <div className="bg-blue-600 rounded-xl p-6 mb-4 text-white">
        <h2 className="text-sm font-semibold text-blue-200 uppercase tracking-wide mb-3">Estimate</h2>
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold">
            {formatCurrency(lead.estimate_low, lead.currency)}
          </span>
          <span className="text-blue-300">–</span>
          <span className="text-3xl font-bold">
            {formatCurrency(lead.estimate_high, lead.currency)}
          </span>
        </div>
        <p className="text-blue-200 text-xs mt-2">{lead.currency}</p>
      </div>

      {/* Metadata */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Submission Details</h2>
        <dl className="space-y-2">
          <div className="flex justify-between">
            <dt className="text-sm text-slate-500">Submitted</dt>
            <dd className="text-sm font-medium text-slate-800">{formatDate(lead.captured_at)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-slate-500">Config Version</dt>
            <dd>
              <span className="text-sm font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                v{lead.config_version}
              </span>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-sm text-slate-500">Lead ID</dt>
            <dd className="text-xs font-mono text-slate-400">{lead._id}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
