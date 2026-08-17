'use client';

import React, { useEffect, useState } from 'react';
import { getAdminConfig, updateAdminConfig } from '@/services/admin.service';
import { ApiClientError } from '@/lib/api';
import type { AdminConfig, ConfigQuestion, ConfigOption } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/**
 * Admin Config Page — allows the owner to edit:
 * - Business info (name, region, currency)
 * - Question labels and active status
 * - Material rates (rate_per_sqft)
 * - Pitch/stories multipliers
 * - Tear-off rates
 * - Min/max for number fields
 * - Calculation modifiers (waste factor, permit fee, range spread)
 *
 * On save, the server increments config_version atomically.
 * No hardcoded question keys or rates appear in this component.
 */
export default function AdminConfigPage() {
  const [config, setConfig] = useState<AdminConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    getAdminConfig()
      .then(setConfig)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 flex items-center gap-2 text-slate-500">
        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Loading configuration…
      </div>
    );
  }

  if (!config) {
    return <div className="p-8 text-red-500">Failed to load configuration.</div>;
  }

  // ── Update helpers ──
  const updateBusiness = (field: keyof AdminConfig['business'], value: string) => {
    setConfig((prev) => prev ? { ...prev, business: { ...prev.business, [field]: value } } : prev);
  };

  const updateModifier = (field: keyof AdminConfig['modifiers'], value: number) => {
    setConfig((prev) => prev ? { ...prev, modifiers: { ...prev.modifiers, [field]: value } } : prev);
  };

  const updateQuestion = (index: number, field: keyof ConfigQuestion, value: unknown) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const updated = [...prev.questions];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, questions: updated };
    });
  };

  const updateOption = (qIndex: number, oIndex: number, field: keyof ConfigOption, value: unknown) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const questions = [...prev.questions];
      const options = [...questions[qIndex].options];
      options[oIndex] = { ...options[oIndex], [field]: value };
      questions[qIndex] = { ...questions[qIndex], options };
      return { ...prev, questions };
    });
  };

  // ── Save handler ──
  const handleSave = async () => {
    if (!config) return;
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const result = await updateAdminConfig({
        business: config.business,
        questions: config.questions,
        modifiers: config.modifiers,
      });
      setSaveMessage({
        type: 'success',
        text: `Configuration saved! Now on version ${result.config_version}. The estimator will use the new rates immediately.`,
      });
      // Update local config_version to reflect save
      setConfig((prev) => prev ? { ...prev, config_version: result.config_version } : prev);
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Failed to save. Please try again.';
      setSaveMessage({ type: 'error', text: msg });
    } finally {
      setIsSaving(false);
    }
  };

  // Sort questions by order for editor display
  const sortedQuestions = [...config.questions].sort((a, b) => a.order - b.order);

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Configuration</h1>
          <p className="text-slate-500 text-sm mt-1">
            Current version: <span className="font-medium text-slate-700">v{config.config_version}</span>
            {' · '}Saving will increment the version automatically.
          </p>
        </div>
        <Button
          id="save-config-btn"
          onClick={handleSave}
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6"
        >
          {isSaving ? 'Saving…' : 'Save Changes'}
        </Button>
      </div>

      {/* Save message */}
      {saveMessage && (
        <div className={`mb-6 p-4 rounded-xl border text-sm ${
          saveMessage.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-700'
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {saveMessage.text}
        </div>
      )}

      {/* ── Business Info ── */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Business Information</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label className="text-sm text-slate-600">Business Name</Label>
            <Input
              id="business-name"
              value={config.business.name}
              onChange={(e) => updateBusiness('name', e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-sm text-slate-600">Region</Label>
            <Input
              id="business-region"
              value={config.business.region}
              onChange={(e) => updateBusiness('region', e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-sm text-slate-600">Currency (ISO code)</Label>
            <Input
              id="business-currency"
              value={config.business.currency}
              onChange={(e) => updateBusiness('currency', e.target.value.toUpperCase())}
              className="mt-1"
              maxLength={3}
            />
          </div>
        </div>
      </section>

      {/* ── Questions ── */}
      <section className="mb-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-800">Questions &amp; Pricing</h2>
        <p className="text-sm text-slate-500">
          Toggle a question off to hide it from the estimator. Changes take effect immediately on save.
        </p>

        {sortedQuestions.map((question, origIndex) => {
          // Find the original index in config.questions (sorting doesn't reorder config array)
          const qIndex = config.questions.findIndex((q) => q.key === question.key);

          return (
            <div key={question.key} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              {/* Question header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-slate-400 bg-slate-200 px-2 py-0.5 rounded">
                    {question.key}
                  </span>
                  <Input
                    id={`question-label-${question.key}`}
                    value={question.label}
                    onChange={(e) => updateQuestion(qIndex, 'label', e.target.value)}
                    className="font-medium text-slate-800 border-0 bg-transparent shadow-none focus-visible:ring-1 p-0 h-auto text-sm"
                  />
                </div>
                {/* Active toggle */}
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs text-slate-500">{question.active ? 'Active' : 'Hidden'}</span>
                  <button
                    id={`toggle-question-${question.key}`}
                    type="button"
                    role="switch"
                    aria-checked={question.active}
                    onClick={() => updateQuestion(qIndex, 'active', !question.active)}
                    className={`relative inline-flex h-5 w-9 rounded-full transition-colors focus:outline-none ${
                      question.active ? 'bg-blue-500' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block w-4 h-4 mt-0.5 rounded-full bg-white shadow transition-transform ${
                        question.active ? 'translate-x-4' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </label>
              </div>

              {/* Number field min/max */}
              {question.type === 'number' && (
                <div className="px-6 py-4 flex gap-4">
                  <div>
                    <Label className="text-xs text-slate-500">Minimum ({question.unit})</Label>
                    <Input
                      id={`question-min-${question.key}`}
                      type="number"
                      value={question.min ?? ''}
                      onChange={(e) => updateQuestion(qIndex, 'min', parseFloat(e.target.value))}
                      className="mt-1 w-32"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-slate-500">Maximum ({question.unit})</Label>
                    <Input
                      id={`question-max-${question.key}`}
                      type="number"
                      value={question.max ?? ''}
                      onChange={(e) => updateQuestion(qIndex, 'max', parseFloat(e.target.value))}
                      className="mt-1 w-32"
                    />
                  </div>
                </div>
              )}

              {/* Select options */}
              {question.type === 'select' && question.options.length > 0 && (
                <div className="px-6 py-4">
                  <div className="space-y-3">
                    {question.options.map((option, oIndex) => (
                      <div
                        key={option.value}
                        className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0"
                      >
                        <span className="text-sm font-medium text-slate-700 min-w-[200px]">
                          {option.label}
                        </span>

                        {/* Rate per sq ft — for material questions */}
                        {option.rate_per_sqft !== undefined && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-400">$/sq ft</span>
                            <Input
                              id={`option-rate-${question.key}-${option.value}`}
                              type="number"
                              step="0.01"
                              value={option.rate_per_sqft}
                              onChange={(e) =>
                                updateOption(qIndex, oIndex, 'rate_per_sqft', parseFloat(e.target.value))
                              }
                              className="w-24 text-sm"
                            />
                          </div>
                        )}

                        {/* Multiplier — for pitch, stories */}
                        {option.multiplier !== undefined && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-400">Multiplier</span>
                            <Input
                              id={`option-multiplier-${question.key}-${option.value}`}
                              type="number"
                              step="0.01"
                              value={option.multiplier}
                              onChange={(e) =>
                                updateOption(qIndex, oIndex, 'multiplier', parseFloat(e.target.value))
                              }
                              className="w-24 text-sm"
                            />
                          </div>
                        )}

                        {/* Tear-off rate — for layers */}
                        {option.tear_off_per_sqft !== undefined && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs text-slate-400">Tear-off $/sq ft</span>
                            <Input
                              id={`option-tearoff-${question.key}-${option.value}`}
                              type="number"
                              step="0.01"
                              value={option.tear_off_per_sqft}
                              onChange={(e) =>
                                updateOption(qIndex, oIndex, 'tear_off_per_sqft', parseFloat(e.target.value))
                              }
                              className="w-24 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* ── Calculation Modifiers ── */}
      <section className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
        <h2 className="text-base font-semibold text-slate-800 mb-1">Calculation Settings</h2>
        <p className="text-sm text-slate-500 mb-4">
          These values affect every estimate. Changes take effect immediately on save.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <Label className="text-sm font-medium text-slate-700">
              Waste Factor
            </Label>
            <p className="text-xs text-slate-400 mb-2">
              Extra material for cuts &amp; waste (e.g. 0.10 = 10%)
            </p>
            <Input
              id="modifier-waste-factor"
              type="number"
              step="0.01"
              min="0"
              max="1"
              value={config.modifiers.waste_factor}
              onChange={(e) => updateModifier('waste_factor', parseFloat(e.target.value))}
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-slate-700">
              Permit Fee
            </Label>
            <p className="text-xs text-slate-400 mb-2">
              Flat permit cost added to every project ($)
            </p>
            <Input
              id="modifier-permit-fee"
              type="number"
              step="1"
              min="0"
              value={config.modifiers.permit_flat_fee}
              onChange={(e) => updateModifier('permit_flat_fee', parseFloat(e.target.value))}
            />
          </div>

          <div>
            <Label className="text-sm font-medium text-slate-700">
              Estimate Range Spread
            </Label>
            <p className="text-xs text-slate-400 mb-2">
              ± % around the mid estimate (e.g. 12 = ±12%)
            </p>
            <Input
              id="modifier-range-spread"
              type="number"
              step="1"
              min="0"
              max="100"
              value={config.modifiers.range_spread_pct}
              onChange={(e) => updateModifier('range_spread_pct', parseFloat(e.target.value))}
            />
          </div>
        </div>
      </section>

      {/* Save button at bottom */}
      <div className="flex justify-end">
        <Button
          id="save-config-bottom-btn"
          onClick={handleSave}
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-5 text-base"
        >
          {isSaving ? 'Saving changes…' : 'Save All Changes'}
        </Button>
      </div>
    </div>
  );
}
