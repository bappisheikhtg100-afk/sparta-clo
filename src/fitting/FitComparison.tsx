import React from 'react';
import {
  FitLabel,
  FittingGarmentType,
  Garment3DFitDimensions,
} from './fittingConfig';

interface FitComparisonProps {
  sizes: string[];
  outOfStockSizes: string[];
  activeSize: string;
  recommendedSize: string | null;
  fitBySize: Record<string, Garment3DFitDimensions>;
  garmentType: FittingGarmentType;
  isBlueprintActive: boolean;
  onToggleBlueprint: () => void;
  onSelectSize: (size: string) => void;
}

function getZoneStatusTone(
  status: 'Tight' | 'Ideal' | 'Relaxed' | 'Loose' | 'Short' | 'Long'
): string {
  if (status === 'Tight' || status === 'Short') {
    return 'text-rose-700 dark:text-rose-400';
  }
  if (status === 'Ideal') {
    return 'text-emerald-700 dark:text-emerald-400';
  }
  return 'text-sky-700 dark:text-sky-400';
}

function getFitAccent(label: FitLabel): string {
  switch (label) {
    case 'Too Small':
      return 'text-rose-700 dark:text-rose-400';
    case 'Slim Fit':
      return 'text-amber-700 dark:text-amber-400';
    case 'Regular Fit':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Relaxed Fit':
    case 'Oversized Fit':
      return 'text-sky-700 dark:text-sky-400';
  }
}

export const FitComparison: React.FC<FitComparisonProps> = ({
  sizes,
  outOfStockSizes,
  activeSize,
  recommendedSize,
  fitBySize,
  garmentType,
  isBlueprintActive,
  onToggleBlueprint,
  onSelectSize,
}) => {
  const activeFit = fitBySize[activeSize];

  return (
    <section aria-label="Size Selection and Fit Analysis" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-stone-500 dark:text-zinc-400">
          Size &amp; Fit
        </h3>

        <button
          type="button"
          onClick={onToggleBlueprint}
          className={`min-h-[28px] px-2.5 border text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
            isBlueprintActive
              ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] dark:border-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#08080A]'
              : 'border-stone-300 dark:border-zinc-700 text-stone-700 dark:text-zinc-300 hover:border-[#111111] dark:hover:border-white'
          }`}
        >
          {isBlueprintActive
            ? 'Back to Model Photo'
            : garmentType === 'sweater'
            ? 'Compare Cut Blueprint'
            : 'Compare Drape Blueprint'}
        </button>
      </div>

      {/* Size Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {sizes.map((size) => {
          const isOut = outOfStockSizes.includes(size);
          const isSelected = activeSize === size;
          const isRec = recommendedSize === size;
          const info = fitBySize[size];

          return (
            <button
              key={size}
              type="button"
              disabled={isOut}
              onClick={() => {
                if (!isOut) onSelectSize(size);
              }}
              className={`min-h-[52px] px-3 py-2 border text-left transition-colors flex flex-col justify-between ${
                isOut
                  ? 'border-stone-200 dark:border-zinc-800/80 text-stone-400 dark:text-zinc-600 cursor-not-allowed opacity-65'
                  : isSelected
                  ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] dark:border-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#08080A] cursor-pointer'
                  : 'border-stone-300 dark:border-zinc-800 text-[#111111] dark:text-zinc-200 hover:border-[#111111] dark:hover:border-zinc-500 cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-1 w-full">
                <span className={`font-mono text-xs font-semibold ${isOut ? 'line-through' : ''}`}>
                  {size}
                </span>
                {isRec && !isOut && (
                  <span className="text-[10px] font-medium opacity-80">Best Fit</span>
                )}
              </div>

              <span
                className={`text-[11px] mt-1 truncate ${
                  isOut
                    ? 'text-rose-600 dark:text-rose-400'
                    : isSelected
                    ? 'opacity-85'
                    : 'text-stone-500 dark:text-zinc-400'
                }`}
              >
                {isOut ? 'Stock Out' : info?.fitLabel ?? ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Unboxed Editorial Fit Summary + Tabular Chart Row */}
      {activeFit && (
        <div className="pt-1 space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-[#111111] dark:text-[#F5F4F0]">
              Size {activeFit.size} Profile
            </span>
            <span className={`text-xs font-semibold ${getFitAccent(activeFit.fitLabel)}`}>
              {activeFit.fitLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 border-y border-stone-200 dark:border-zinc-800/80">
            {activeFit.chartMetrics.map((m) => (
              <div key={m.label}>
                <p className="text-[11px] text-stone-500 dark:text-zinc-400">{m.label}</p>
                <p className="font-mono tabular-nums text-xs font-semibold text-[#111111] dark:text-[#F5F4F0] mt-0.5">
                  {m.value}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {activeFit.zoneFeedback.map((item) => (
              <div
                key={item.zone}
                className="flex items-baseline justify-between gap-4 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-medium text-[#111111] dark:text-zinc-200">
                    {item.zone}
                  </span>
                  <span className="text-stone-500 dark:text-zinc-400"> · {item.detail}</span>
                </div>
                <span className={`shrink-0 text-[11px] font-semibold ${getZoneStatusTone(item.status)}`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
