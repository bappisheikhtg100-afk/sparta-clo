import React, { useEffect, useState } from 'react';
import {
  BodyBuildType,
  CustomerMeasurements,
  FitPreference,
  HEIGHT_BOUNDS,
  WEIGHT_BOUNDS,
} from './fittingConfig';

interface MeasurementInputProps {
  measurements: CustomerMeasurements;
  onChange: (next: CustomerMeasurements) => void;
}

function cmToFeetInches(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export const MeasurementInput: React.FC<MeasurementInputProps> = ({
  measurements,
  onChange,
}) => {
  const [heightDraft, setHeightDraft] = useState(String(measurements.heightCm));
  const [weightDraft, setWeightDraft] = useState(String(measurements.weightKg));
  const [heightWarning, setHeightWarning] = useState<string | null>(null);
  const [weightWarning, setWeightWarning] = useState<string | null>(null);

  useEffect(() => {
    setHeightDraft(String(measurements.heightCm));
  }, [measurements.heightCm]);

  useEffect(() => {
    setWeightDraft(String(measurements.weightKg));
  }, [measurements.weightKg]);

  const handleHeightText = (raw: string) => {
    setHeightDraft(raw);
    const num = Number(raw);
    if (!raw.trim() || Number.isNaN(num)) {
      setHeightWarning('Enter height in cm.');
      return;
    }
    if (num < HEIGHT_BOUNDS.min || num > HEIGHT_BOUNDS.max) {
      setHeightWarning(`Supported range: ${HEIGHT_BOUNDS.min}–${HEIGHT_BOUNDS.max} cm.`);
      return;
    }
    setHeightWarning(null);
    onChange({ ...measurements, heightCm: Math.round(num) });
  };

  const commitHeightBlur = () => {
    const num = Number(heightDraft);
    const clamped = Number.isFinite(num)
      ? Math.min(HEIGHT_BOUNDS.max, Math.max(HEIGHT_BOUNDS.min, Math.round(num)))
      : measurements.heightCm;
    setHeightDraft(String(clamped));
    setHeightWarning(null);
    if (clamped !== measurements.heightCm) {
      onChange({ ...measurements, heightCm: clamped });
    }
  };

  const handleWeightText = (raw: string) => {
    setWeightDraft(raw);
    const num = Number(raw);
    if (!raw.trim() || Number.isNaN(num)) {
      setWeightWarning('Enter weight in kg.');
      return;
    }
    if (num < WEIGHT_BOUNDS.min || num > WEIGHT_BOUNDS.max) {
      setWeightWarning(`Supported range: ${WEIGHT_BOUNDS.min}–${WEIGHT_BOUNDS.max} kg.`);
      return;
    }
    setWeightWarning(null);
    onChange({ ...measurements, weightKg: Math.round(num) });
  };

  const commitWeightBlur = () => {
    const num = Number(weightDraft);
    const clamped = Number.isFinite(num)
      ? Math.min(WEIGHT_BOUNDS.max, Math.max(WEIGHT_BOUNDS.min, Math.round(num)))
      : measurements.weightKg;
    setWeightDraft(String(clamped));
    setWeightWarning(null);
    if (clamped !== measurements.weightKg) {
      onChange({ ...measurements, weightKg: clamped });
    }
  };

  const preferences: { value: FitPreference; label: string }[] = [
    { value: 'slim', label: 'Slim' },
    { value: 'regular', label: 'Regular' },
    { value: 'relaxed', label: 'Relaxed' },
  ];

  const builds: { value: BodyBuildType; label: string }[] = [
    { value: 'lean', label: 'Lean' },
    { value: 'regular', label: 'Balanced' },
    { value: 'athletic', label: 'Athletic' },
    { value: 'broad', label: 'Broad' },
  ];

  const currentBuild = measurements.bodyBuild || 'regular';

  return (
    <section aria-label="Body Proportions" className="space-y-5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-stone-500 dark:text-zinc-400">
          Measurements
        </h3>
        <span className="text-xs font-mono tabular-nums text-stone-500 dark:text-zinc-400">
          {cmToFeetInches(measurements.heightCm)} · {Math.round(measurements.weightKg * 2.20462)} lbs
        </span>
      </div>

      {/* Height & Weight Hairline Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between border-b border-stone-300 dark:border-zinc-700 pb-1.5">
            <label
              htmlFor="sparta-fit-height"
              className="text-xs font-medium text-[#111111] dark:text-[#F5F4F0]"
            >
              Height
            </label>
            <div className="flex items-baseline gap-1">
              <input
                id="sparta-fit-height"
                type="number"
                inputMode="numeric"
                min={HEIGHT_BOUNDS.min}
                max={HEIGHT_BOUNDS.max}
                value={heightDraft}
                onChange={(e) => handleHeightText(e.target.value)}
                onBlur={commitHeightBlur}
                className="w-12 text-right font-mono tabular-nums text-sm font-semibold bg-transparent text-[#111111] dark:text-[#F5F4F0] focus:outline-none"
              />
              <span className="text-xs text-stone-400 dark:text-zinc-500">cm</span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Height slider in cm"
            min={HEIGHT_BOUNDS.min}
            max={HEIGHT_BOUNDS.max}
            step={1}
            value={measurements.heightCm}
            onChange={(e) => {
              setHeightWarning(null);
              onChange({ ...measurements, heightCm: Number(e.target.value) });
            }}
            className="w-full accent-[#111111] dark:accent-[#F5F4F0] cursor-pointer h-1"
          />

          {heightWarning && (
            <p role="alert" className="text-[11px] text-amber-700 dark:text-amber-400">
              {heightWarning}
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-baseline justify-between border-b border-stone-300 dark:border-zinc-700 pb-1.5">
            <label
              htmlFor="sparta-fit-weight"
              className="text-xs font-medium text-[#111111] dark:text-[#F5F4F0]"
            >
              Weight
            </label>
            <div className="flex items-baseline gap-1">
              <input
                id="sparta-fit-weight"
                type="number"
                inputMode="numeric"
                min={WEIGHT_BOUNDS.min}
                max={WEIGHT_BOUNDS.max}
                value={weightDraft}
                onChange={(e) => handleWeightText(e.target.value)}
                onBlur={commitWeightBlur}
                className="w-12 text-right font-mono tabular-nums text-sm font-semibold bg-transparent text-[#111111] dark:text-[#F5F4F0] focus:outline-none"
              />
              <span className="text-xs text-stone-400 dark:text-zinc-500">kg</span>
            </div>
          </div>

          <input
            type="range"
            aria-label="Weight slider in kg"
            min={WEIGHT_BOUNDS.min}
            max={WEIGHT_BOUNDS.max}
            step={1}
            value={measurements.weightKg}
            onChange={(e) => {
              setWeightWarning(null);
              onChange({ ...measurements, weightKg: Number(e.target.value) });
            }}
            className="w-full accent-[#111111] dark:accent-[#F5F4F0] cursor-pointer h-1"
          />

          {weightWarning && (
            <p role="alert" className="text-[11px] text-amber-700 dark:text-amber-400">
              {weightWarning}
            </p>
          )}
        </div>
      </div>

      {/* Optional Build Preset & Fit Preference */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs text-stone-600 dark:text-zinc-400">Build Profile</span>
          <div className="inline-flex border border-stone-200 dark:border-zinc-800">
            {builds.map((b) => {
              const active = currentBuild === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => onChange({ ...measurements, bodyBuild: b.value })}
                  className={`min-h-[32px] px-2.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A]'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {b.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 flex-wrap">
          <span className="text-xs text-stone-600 dark:text-zinc-400">Fit Preference</span>
          <div className="inline-flex border border-stone-200 dark:border-zinc-800">
            {preferences.map((pref) => {
              const active = measurements.fitPreference === pref.value;
              return (
                <button
                  key={pref.value}
                  type="button"
                  onClick={() => onChange({ ...measurements, fitPreference: pref.value })}
                  className={`min-h-[32px] px-3 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A]'
                      : 'text-stone-600 dark:text-zinc-400 hover:text-[#111111] dark:hover:text-white'
                  }`}
                >
                  {pref.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-500">
        Height, weight, and build generate an approximate proportion estimate — not an exact body scan.
      </p>
    </section>
  );
};
