'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

const contactSchema = z.object({
  name: z.string().min(1, 'Your name is required'),
  phone: z.string().min(7, 'A valid phone number is required'),
  email: z.string().email('Please enter a valid email address'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

interface ContactStepProps {
  onSubmit: (data: ContactFormValues) => void;
  isSubmitting: boolean;
}

/**
 * ContactStep — collects name, phone, email before the estimate is generated.
 *
 * This step always comes after all config-driven questions.
 * Contact fields are fixed and intentionally not config-driven (they are
 * infrastructure, not business configuration).
 */
export function ContactStep({ onSubmit, isSubmitting }: ContactStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold text-slate-800 mb-2">
        Almost there!
      </h2>
      <p className="text-slate-500 mb-8">
        Enter your contact details and we will calculate your personalized estimate.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {/* Name */}
        <div className="space-y-1">
          <Label htmlFor="contact-name" className="text-sm font-medium text-slate-700">
            Full Name
          </Label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Jane Smith"
            className={`py-5 ${errors.name ? 'border-red-400' : ''}`}
            {...register('name')}
            aria-describedby={errors.name ? 'name-error' : undefined}
            aria-invalid={!!errors.name}
          />
          {errors.name && (
            <p id="name-error" className="text-sm text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-1">
          <Label htmlFor="contact-phone" className="text-sm font-medium text-slate-700">
            Phone Number
          </Label>
          <Input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            placeholder="e.g. (614) 555-0100"
            className={`py-5 ${errors.phone ? 'border-red-400' : ''}`}
            {...register('phone')}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            aria-invalid={!!errors.phone}
          />
          {errors.phone && (
            <p id="phone-error" className="text-sm text-red-500">{errors.phone.message}</p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1">
          <Label htmlFor="contact-email" className="text-sm font-medium text-slate-700">
            Email Address
          </Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="e.g. jane@example.com"
            className={`py-5 ${errors.email ? 'border-red-400' : ''}`}
            {...register('email')}
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={!!errors.email}
          />
          {errors.email && (
            <p id="email-error" className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          id="contact-submit-btn"
          className="w-full py-6 text-base font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl mt-2"
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Calculating your estimate…
            </span>
          ) : (
            'Get My Estimate →'
          )}
        </Button>
      </form>

      <p className="text-xs text-slate-400 text-center mt-4">
        Your information is kept confidential and will only be used to follow up on your estimate.
      </p>
    </div>
  );
}
