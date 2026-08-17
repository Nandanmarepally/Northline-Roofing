'use client';

import React from 'react';
import type { ConfigQuestion, AnswerValue } from '@/types';
import { NumberField } from './fields/NumberField';
import { SelectField } from './fields/SelectField';

/**
 * Field component registry.
 *
 * This is the core of the config-driven architecture on the frontend.
 * Adding a new question type = adding one entry here.
 * No switch statements, no if/else chains, no hardcoded question rendering.
 */
const fieldRegistry: Record<
  string,
  React.FC<{
    question: ConfigQuestion;
    value: AnswerValue | undefined;
    onChange: (value: AnswerValue) => void;
    error?: string;
  }>
> = {
  number: NumberField,
  select: SelectField,
};

interface DynamicQuestionStepProps {
  question: ConfigQuestion;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}

/**
 * DynamicQuestionStep renders the correct field type based on question.type.
 *
 * The question data comes entirely from the API config — never from the component itself.
 * If a question type is not in the registry, it renders a graceful fallback.
 */
export function DynamicQuestionStep({
  question,
  value,
  onChange,
  error,
}: DynamicQuestionStepProps) {
  const FieldComponent = fieldRegistry[question.type];

  if (!FieldComponent) {
    // Graceful fallback for unknown future question types
    return (
      <div className="text-slate-500 text-sm p-4 border border-dashed rounded-lg">
        Unsupported question type: <code>{question.type}</code>
      </div>
    );
  }

  return (
    <div className="w-full">
      <h2 className="text-2xl font-semibold text-slate-800 mb-2">{question.label}</h2>
      {question.unit && (
        <p className="text-sm text-slate-500 mb-6">Enter value in {question.unit}</p>
      )}
      <FieldComponent
        question={question}
        value={value}
        onChange={onChange}
        error={error}
      />
    </div>
  );
}
