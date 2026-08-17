'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getMe, logout } from '@/services/admin.service';

/**
 * AdminLayout — wraps all admin pages with:
 * 1. Auth guard: redirects to /admin/login if not authenticated
 * 2. Left sidebar featuring the background image with contrast overlay
 * 3. Logout button
 *
 * Excludes /admin/login from auth verification so the login form renders immediately.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  const [isLoading, setIsLoading] = useState(!isLoginPage);
  const [username, setUsername] = useState<string>('');

  useEffect(() => {
    if (isLoginPage) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    getMe()
      .then((data) => {
        if (isMounted) {
          setUsername(data.username);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsLoading(false);
          router.replace('/admin/login');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [pathname, isLoginPage, router]);

  // For /admin/login, render children immediately without sidebar/guard
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Show loading state while verifying session for protected routes
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-slate-600 text-sm font-medium flex items-center gap-3 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200">
          <svg className="animate-spin w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Verifying session…
        </div>
      </div>
    );
  }

  const navLinks = [
    { href: '/admin', label: 'Dashboard', icon: '⊞' },
    { href: '/admin/config', label: 'Configuration', icon: '⚙' },
    { href: '/admin/leads', label: 'Leads', icon: '👥' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar with Image Background */}
      <aside className="relative w-64 text-white flex flex-col shadow-2xl flex-shrink-0 overflow-hidden border-r border-slate-800">
        {/* Background image */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Image
            src="/login-bg.webp"
            alt="Sidebar background"
            fill
            priority
            sizes="256px"
            className="object-cover object-center"
          />
          {/* Subtle dark backdrop overlay for contrast */}
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-[2px]" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 flex flex-col h-full">
          {/* Brand */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl overflow-hidden shadow-md shadow-blue-600/30 border border-white/20 flex-shrink-0 relative">
                <Image
                  src="/logo.png"
                  alt="Northline Roofing Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-bold text-sm leading-tight text-white">Northline Roofing</p>
                <p className="text-slate-300 text-xs font-medium">Owner Panel</p>
              </div>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex-1 p-4 space-y-1.5">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="text-base">{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* User + logout */}
          <div className="p-4 border-t border-white/10 bg-black/25 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-white">{username || 'wantace123'}</p>
                <p className="text-xs text-slate-300">Administrator</p>
              </div>
              <button
                onClick={async () => {
                  await logout().catch(() => {});
                  router.replace('/admin/login');
                }}
                id="admin-logout-btn"
                className="text-xs text-slate-300 hover:text-red-400 font-medium transition-colors px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15"
                title="Sign out"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
