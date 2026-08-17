'use client';

import React, { useState } from 'react';
import type { PublicConfig, AnswerValue, EstimateResult } from '@/types';
import { submitEstimate } from '@/services/estimate.service';
import { ApiClientError } from '@/lib/api';
import { DynamicQuestionStep } from './DynamicQuestionStep';
import { ContactStep } from './ContactStep';
import { EstimateResultStep } from './EstimateResult';
import { ProgressBar } from './ProgressBar';
import { Button } from '@/components/ui/button';

interface EstimatorWizardProps {
  config: PublicConfig;
}

type WizardStep = 'question' | 'contact' | 'result';

/**
 * EstimatorWizard — orchestrates the full multi-step estimation flow.
 *
 * Step flow:
 *   [question_0] → [question_1] → ... → [question_N] → [contact] → [result]
 *
 * The wizard:
 * 1. Renders config questions dynamically (never hardcoded)
 * 2. Collects answers in state
 * 3. Validates each answer before advancing
 * 4. Collects contact info on the final step
 * 5. Submits everything to POST /api/estimate
 * 6. Displays the server-returned estimate range
 *
 * The estimator never calculates anything — it only collects and submits.
 */
export function EstimatorWizard({ config }: EstimatorWizardProps) {
  const { questions } = config;

  // Step tracking
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [wizardStep, setWizardStep] = useState<WizardStep>('question');

  // Answers collected so far (key → value map)
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});

  // Per-field validation errors
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | undefined>(undefined);
  const [estimateResult, setEstimateResult] = useState<EstimateResult | null>(null);

  const currentQuestion = questions[currentQuestionIndex];
  // Total steps = all questions + contact step (result is not counted in progress)
  const totalSteps = questions.length + 1;
  const currentStep = wizardStep === 'question' ? currentQuestionIndex : questions.length;

  // ── Answer change handler ──
  const handleAnswerChange = (value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.key]: value }));
    setFieldError(undefined);
  };

  // ── Validate current question before advancing ──
  const validateCurrentQuestion = (): boolean => {
    const answer = answers[currentQuestion.key];

    if (currentQuestion.required && (answer === undefined || answer === '' || answer === null)) {
      setFieldError('This field is required');
      return false;
    }

    if (currentQuestion.type === 'number' && answer !== undefined && answer !== '') {
      const num = Number(answer);
      if (isNaN(num)) {
        setFieldError('Please enter a valid number');
        return false;
      }
      if (currentQuestion.min !== undefined && num < currentQuestion.min) {
        setFieldError(
          `Minimum value is ${currentQuestion.min.toLocaleString()} ${currentQuestion.unit ?? ''}`
        );
        return false;
      }
      if (currentQuestion.max !== undefined && num > currentQuestion.max) {
        setFieldError(
          `Maximum value is ${currentQuestion.max.toLocaleString()} ${currentQuestion.unit ?? ''}`
        );
        return false;
      }
    }

    return true;
  };

  // ── Navigation: Next ──
  const handleNext = () => {
    if (!validateCurrentQuestion()) return;

    setFieldError(undefined);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((i) => i + 1);
    } else {
      // All questions answered — move to contact step
      setWizardStep('contact');
    }
  };

  // ── Navigation: Back ──
  const handleBack = () => {
    setFieldError(undefined);
    if (wizardStep === 'contact') {
      setWizardStep('question');
      setCurrentQuestionIndex(questions.length - 1);
    } else if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((i) => i - 1);
    }
  };

  // ── Contact form submission → API call ──
  const handleContactSubmit = async (contact: {
    name: string;
    phone: string;
    email: string;
  }) => {
    setIsSubmitting(true);
    setSubmitError(undefined);

    try {
      const result = await submitEstimate({
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        answers,
      });

      setEstimateResult(result);
      setWizardStep('result');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Start over ──
  const handleStartOver = () => {
    setAnswers({});
    setCurrentQuestionIndex(0);
    setWizardStep('question');
    setEstimateResult(null);
    setSubmitError(undefined);
    setFieldError(undefined);
  };

  // ── Keyboard: Enter to advance ──
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && wizardStep === 'question') {
      handleNext();
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto" onKeyDown={handleKeyDown}>
      {/* Header — business name from API config */}
      <div className="text-center mb-8">
        <p className="text-sm font-medium text-blue-600 uppercase tracking-widest mb-1">
          {config.business.name}
        </p>
        <h1 className="text-3xl font-bold text-slate-800">Roofing Cost Estimator</h1>
        <p className="text-slate-500 mt-2">
          Answer a few questions to get your free estimate
        </p>
      </div>

      {/* Progress Bar — only shown during question and contact steps */}
      {wizardStep !== 'result' && (
        <div className="mb-8">
          <ProgressBar
            currentStep={currentStep}
            totalSteps={totalSteps}
            stepLabel={
              wizardStep === 'contact'
                ? 'Contact Information'
                : currentQuestion?.label
            }
          />
        </div>
      )}

      {/* Content Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
        {/* ── Question Steps ── */}
        {wizardStep === 'question' && currentQuestion && (
          <div>
            <DynamicQuestionStep
              question={currentQuestion}
              value={answers[currentQuestion.key]}
              onChange={handleAnswerChange}
              error={fieldError}
            />

            {/* Navigation buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentQuestionIndex === 0}
                id="wizard-back-btn"
                className="px-6"
              >
                ← Back
              </Button>
              <Button
                onClick={handleNext}
                id="wizard-next-btn"
                className="px-8 bg-blue-600 hover:bg-blue-500 text-white"
              >
                {currentQuestionIndex === questions.length - 1 ? 'Continue →' : 'Next →'}
              </Button>
            </div>
          </div>
        )}

        {/* ── Contact Step ── */}
        {wizardStep === 'contact' && (
          <div>
            {/* Back button above the form */}
            <button
              onClick={handleBack}
              className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors"
            >
              ← Back
            </button>
            <ContactStep
              onSubmit={handleContactSubmit}
              isSubmitting={isSubmitting}
            />
            {submitError && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{submitError}</p>
              </div>
            )}
          </div>
        )}

        {/* ── Result Step ── */}
        {wizardStep === 'result' && estimateResult && (
          <EstimateResultStep
            result={estimateResult}
            onStartOver={handleStartOver}
          />
        )}
      </div>
    </div>
  );
}
