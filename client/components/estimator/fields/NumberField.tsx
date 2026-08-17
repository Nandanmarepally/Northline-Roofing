'use client';

import React from 'react';
import type { ConfigQuestion, AnswerValue } from '@/types';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface NumberFieldProps {
  question: ConfigQuestion;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}

/**
 * NumberField — renders a numeric input for "number" type questions.
 *
 * Validation constraints (min, max) come from the question config.
 * The label, unit, min, and max are never hardcoded here.
 */
export function NumberField({ question, value, onChange, error }: NumberFieldProps) {
  const inputId = `field-${question.key}`;

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="sr-only">
        {question.label}
      </Label>
      <div className="relative">
        <Input
          id={inputId}
          type="number"
          inputMode="numeric"
          value={value !== undefined ? String(value) : ''}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === '') {
              onChange('');
            } else {
              const num = parseFloat(raw);
              if (!isNaN(num)) onChange(num);
            }
          }}
          min={question.min}
          max={question.max}
          placeholder={
            question.min !== undefined && question.max !== undefined
              ? `${question.min.toLocaleString()} – ${question.max.toLocaleString()}`
              : 'Enter a value'
          }
          className={`text-lg py-6 px-4 ${
            error
              ? 'border-red-400 focus-visible:ring-red-400'
              : 'border-slate-300'
          }`}
          aria-describedby={error ? `${inputId}-error` : undefined}
          aria-invalid={!!error}
        />
        {question.unit && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
            {question.unit}
          </span>
        )}
      </div>

      {/* Validation constraints hint */}
      {question.min !== undefined && question.max !== undefined && (
        <p className="text-xs text-slate-500">
          Between {question.min.toLocaleString()} and {question.max.toLocaleString()}{' '}
          {question.unit ?? ''}
        </p>
      )}

      {/* Error message */}
      {error && (
        <p id={`${inputId}-error`} className="text-sm text-red-500 flex items-center gap-1">
          <span aria-hidden>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
