'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { login } from '@/services/admin.service';
import { ApiClientError } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const [serverError, setServerError] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setServerError(undefined);

    try {
      await login(data.username, data.password);
      // On success, the server sets an HTTP-only cookie.
      // Redirect to the admin dashboard with fresh session state
      window.location.href = '/admin';
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError('Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/login-bg.webp"
          alt="Roofing architectural background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Dark overlay for contrast and readability */}
        <div className="absolute inset-0 bg-slate-950/65 backdrop-blur-[2px]" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-md my-8">
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl overflow-hidden shadow-xl shadow-blue-600/30 mb-4 border border-white/20 relative">
            <Image
              src="/logo.png"
              alt="Northline Roofing Logo"
              fill
              className="object-cover"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm">
            Owner Portal
          </h1>
          <p className="text-slate-300 text-sm mt-1 font-medium">
            Northline Roofing &amp; Exteriors
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8 border border-white/40">
          <h2 className="text-lg font-bold text-slate-900 mb-6">
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {/* Username */}
            <div className="space-y-1">
              <Label htmlFor="login-username" className="text-sm font-semibold text-slate-700">
                Username
              </Label>
              <Input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="Enter username"
                {...register('username')}
                className={`py-5 bg-white ${errors.username ? 'border-red-400' : 'border-slate-300'}`}
                aria-invalid={!!errors.username}
              />
              {errors.username && (
                <p className="text-sm text-red-500">{errors.username.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1">
              <Label htmlFor="login-password" className="text-sm font-semibold text-slate-700">
                Password
              </Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
                className={`py-5 bg-white ${errors.password ? 'border-red-400' : 'border-slate-300'}`}
                aria-invalid={!!errors.password}
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            {/* Server error */}
            {serverError && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600 font-medium">{serverError}</p>
              </div>
            )}

            <Button
              type="submit"
              id="login-submit-btn"
              disabled={isLoading}
              className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base rounded-xl transition-all shadow-md shadow-blue-600/30 mt-2"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </span>
              ) : (
                'Sign In →'
              )}
            </Button>
          </form>
        </div>

        <p className="text-center text-slate-300 text-xs mt-6 font-medium drop-shadow-sm">
          Protected access for Northline Roofing &amp; Exteriors management.
        </p>
      </div>
    </div>
  );
}
