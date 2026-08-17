'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getPublicConfig } from '@/services/config.service';
import { EstimatorWizard } from '@/components/estimator/EstimatorWizard';
import type { PublicConfig } from '@/types';

/**
 * EstimatorPage — Client component with instant interactive hydration.
 * Loads live configuration from Express API on mount and passes to EstimatorWizard.
 */
export default function EstimatorPage() {
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    getPublicConfig()
      .then((data) => {
        if (isMounted) {
          setConfig(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Unable to load estimator configuration.');
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-slate-800 hover:text-blue-600 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden shadow-sm border border-slate-200 flex-shrink-0 relative">
              <Image
                src="/logo.png"
                alt="Northline Roofing Logo"
                fill
                className="object-cover"
              />
            </div>
            <span className="font-bold text-sm tracking-tight">Northline Roofing</span>
          </Link>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            Free Estimate Tool
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 py-10 px-4 flex items-center justify-center">
        {/* Loading state */}
        {isLoading && (
          <div className="w-full max-w-lg mx-auto text-center py-16">
            <div className="inline-flex items-center gap-3 bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-200">
              <svg className="animate-spin w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <span className="text-slate-600 text-sm font-medium">Loading estimator…</span>
            </div>
          </div>
        )}

        {/* Error state */}
        {!isLoading && error && (
          <div className="w-full max-w-lg mx-auto">
            <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center shadow-sm">
              <div className="text-red-500 mb-2 text-3xl">⚠️</div>
              <h2 className="text-lg font-bold text-red-800 mb-1">
                Estimator Unavailable
              </h2>
              <p className="text-red-600 text-sm">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Wizard */}
        {!isLoading && config && !error && (
          <div className="w-full">
            <EstimatorWizard config={config} />
          </div>
        )}
      </main>
    </div>
  );
}
