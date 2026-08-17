import Link from 'next/link';
import Image from 'next/image';
import { ImageCarousel } from '@/components/ImageCarousel';

/**
 * Landing page — introduces Northline Roofing and directs homeowners to the estimator.
 * Features an image carousel with real roofing project photos and a direct CTA.
 */
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md shadow-blue-600/20 border border-slate-200 flex-shrink-0 relative">
              <Image
                src="/logo.png"
                alt="Northline Roofing Logo"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-lg leading-tight block">
                Northline Roofing
              </span>
              <span className="text-xs text-slate-500 font-medium block">
                &amp; Exteriors · Columbus, OH
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/admin"
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors hidden sm:block"
            >
              Owner Portal
            </Link>
            <Link
              href="/estimator"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
            >
              Calculate Estimate
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Carousel */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          {/* Left Column: Headline, Description & CTA */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
              Fast &amp; Accurate Estimation
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Get an Instant <br />
              <span className="text-blue-600">Roofing Estimate</span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-xl">
              No sales calls, no commitment. Answer a few simple questions about your home and receive an upfront project range calculated specifically for your roof in under 2 minutes.
            </p>

            {/* CTA Button */}
            <div className="pt-2 flex flex-col sm:flex-row gap-4">
              <Link
                href="/estimator"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white text-lg font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/30 hover:-translate-y-0.5"
              >
                Get My Free Estimate
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                  />
                </svg>
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 border-t border-slate-200 grid grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-green-600 font-bold text-sm">
                  <span>✓</span> 100% Free
                </div>
                <p className="text-xs text-slate-500 mt-0.5">No hidden obligations</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-green-600 font-bold text-sm">
                  <span>✓</span> Instant Results
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Takes under 2 mins</p>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-green-600 font-bold text-sm">
                  <span>✓</span> Local Rates
                </div>
                <p className="text-xs text-slate-500 mt-0.5">Columbus &amp; Central OH</p>
              </div>
            </div>
          </div>

          {/* Right Column: Image Carousel Showcase */}
          <div className="lg:col-span-6">
            <ImageCarousel />
          </div>
        </div>
      </main>
    </div>
  );
}
