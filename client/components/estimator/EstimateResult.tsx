'use client';

import React from 'react';
import type { EstimateResult } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface EstimateResultProps {
  result: EstimateResult;
  onStartOver: () => void;
}

/**
 * EstimateResult — the final step of the wizard.
 *
 * Displays estimate_low and estimate_high in a compact, perfectly visible card.
 * Uses formatCurrency with narrow symbol formatting to prevent text overflow.
 */
export function EstimateResultStep({ result, onStartOver }: EstimateResultProps) {
  return (
    <div className="w-full text-center max-w-md mx-auto">
      {/* Success checkmark badge */}
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-50 border border-green-200 mb-5 shadow-sm">
        <svg
          className="w-8 h-8 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>

      <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mb-1.5">
        Your Estimate is Ready
      </h2>
      <p className="text-slate-500 text-sm mb-6 max-w-xs mx-auto">
        Based on your specifications, here is your estimated project investment:
      </p>

      {/* Compact, clean estimate price card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl px-5 py-6 mb-6 shadow-xl shadow-blue-600/20 text-white border border-blue-500/30 overflow-hidden">
        <p className="text-blue-100 text-xs font-semibold uppercase tracking-wider mb-2.5">
          Estimated Project Range
        </p>

        <div className="flex items-center justify-center gap-2 flex-wrap sm:flex-nowrap">
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {formatCurrency(result.estimate_low, result.currency)}
          </span>
          <span className="text-blue-200 text-lg font-light px-0.5">–</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {formatCurrency(result.estimate_high, result.currency)}
          </span>
        </div>

        <p className="text-blue-100/90 text-xs mt-2.5 font-medium">
          Includes materials, labor, tear-off &amp; municipal permits
        </p>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-slate-500 mb-8 max-w-sm mx-auto leading-relaxed">
        This estimate reflects standard rates for your area. Final project pricing is confirmed after a complimentary on-site inspection.
      </p>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={onStartOver}
          variant="outline"
          id="start-over-btn"
          className="px-5 py-2.5 text-sm font-medium border-slate-300 text-slate-700 hover:bg-slate-50"
        >
          New estimate
        </Button>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium transition-colors"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
