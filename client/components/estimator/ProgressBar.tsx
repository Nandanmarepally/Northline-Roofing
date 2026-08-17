'use client';

import React from 'react';

interface ProgressBarProps {
  currentStep: number;  // 0-indexed
  totalSteps: number;
  stepLabel?: string;
}

/**
 * ProgressBar — shows current step position in the estimator wizard.
 *
 * totalSteps comes from the number of active questions + contact step.
 * It is never hardcoded — the question count comes from the API config.
 */
export function ProgressBar({ currentStep, totalSteps, stepLabel }: ProgressBarProps) {
  const percentage = Math.round(((currentStep) / totalSteps) * 100);
  const displayStep = currentStep + 1;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-slate-600">
          Step {displayStep} of {totalSteps}
        </span>
        {stepLabel && (
          <span className="text-sm text-slate-400 hidden sm:block">{stepLabel}</span>
        )}
        <span className="text-sm text-blue-600 font-medium">{percentage}%</span>
      </div>
      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
        <div
          className="h-2 rounded-full bg-blue-500 transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Step ${displayStep} of ${totalSteps}`}
        />
      </div>
    </div>
  );
}
