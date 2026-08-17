'use client';

import React from 'react';
import type { ConfigQuestion, ConfigOption, AnswerValue } from '@/types';

interface SelectFieldProps {
  question: ConfigQuestion;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}

/**
 * SelectField — renders radio-button cards for "select" type questions.
 *
 * Options (labels, values) come entirely from question.options — the config.
 * No option text or values are hardcoded in this component.
 *
 * Using large radio cards rather than a dropdown improves mobile usability
 * for homeowners who are the primary audience.
 */
export function SelectField({ question, value, onChange, error }: SelectFieldProps) {
  return (
    <div className="space-y-3">
      <div
        className="space-y-3"
        role="radiogroup"
        aria-label={question.label}
        aria-invalid={!!error}
      >
        {question.options.map((option: ConfigOption) => {
          const isSelected = String(value) === option.value;
          const inputId = `${question.key}-${option.value}`;

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <input
                id={inputId}
                type="radio"
                name={question.key}
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              {/* Custom radio indicator */}
              <div
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {isSelected && (
                  <div className="w-2 h-2 rounded-full bg-white" />
                )}
              </div>
              <span
                className={`text-base font-medium transition-colors ${
                  isSelected ? 'text-blue-700' : 'text-slate-700'
                }`}
              >
                {option.label}
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p className="text-sm text-red-500 flex items-center gap-1">
          <span aria-hidden>⚠</span> {error}
        </p>
      )}
    </div>
  );
}
