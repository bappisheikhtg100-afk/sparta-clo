import React from 'react';
import { SizeRecommendationResult } from './fittingConfig';

interface SizeRecommendationProps {
  recommendation: SizeRecommendationResult;
  activeSize: string;
  onApplyRecommended: (size: string) => void;
}

export const SizeRecommendation: React.FC<SizeRecommendationProps> = ({
  recommendation,
  activeSize,
  onApplyRecommended,
}) => {
  const { recommendedSize, explanation, confidenceNote, disclaimer } = recommendation;
  const isShowingRecommended = recommendedSize !== null && activeSize === recommendedSize;

  return (
    <section
      aria-label="Smart Size Recommendation"
      className="py-4 border-y border-stone-200 dark:border-zinc-800 space-y-2"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-display text-xl sm:text-2xl font-normal text-[#111111] dark:text-[#F5F4F0] leading-snug">
            {recommendedSize
              ? `Based on your measurements, we recommend Size ${recommendedSize}.`
              : 'No in-stock sizes currently match.'}
          </p>
          <p className="text-xs text-stone-600 dark:text-zinc-300 mt-1">{explanation}</p>
        </div>

        {recommendedSize && !isShowingRecommended && (
          <button
            type="button"
            onClick={() => onApplyRecommended(recommendedSize)}
            className="shrink-0 min-h-[34px] px-3.5 py-1.5 bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A] text-[11px] font-medium whitespace-nowrap cursor-pointer hover:opacity-85 transition-opacity"
          >
            Select {recommendedSize}
          </button>
        )}
      </div>

      <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-400">
        {confidenceNote} {disclaimer}
      </p>
    </section>
  );
};
