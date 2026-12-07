import React from 'react';
import { ColorSwatch } from '../types/store';

interface ColorSelectorProps {
  colors: ColorSwatch[];
  activeColorName: string | undefined;
  onSelectColor: (swatch: ColorSwatch) => void;
}

export const ColorSelector: React.FC<ColorSelectorProps> = ({
  colors,
  activeColorName,
  onSelectColor,
}) => {
  if (!colors || colors.length === 0) return null;

  const activeSwatch = colors.find((c) => c.name === activeColorName);

  return (
    <section aria-label="Colorway Selector" className="space-y-3 pt-2 border-t border-stone-200 dark:border-zinc-800/80">
      <div className="flex items-baseline justify-between">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-stone-500 dark:text-zinc-400">
          Colorway
        </h3>
        <span className="text-xs font-medium text-[#111111] dark:text-[#F5F4F0]">
          {activeColorName || 'Default'}
          {activeSwatch?.inStock === false && (
            <span className="ml-1.5 text-rose-600 dark:text-rose-400 font-semibold">
              · Stock Out
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {colors.map((swatch) => {
          const isSelected = activeColorName === swatch.name;
          const isOut = swatch.inStock === false;
          return (
            <button
              key={swatch.name}
              type="button"
              onClick={() => onSelectColor(swatch)}
              className={`min-h-[40px] px-3.5 py-2 border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSelected
                  ? isOut
                    ? 'border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-300'
                    : 'border-[#111111] bg-[#111111] text-[#FAF9F6] dark:border-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#08080A]'
                  : isOut
                  ? 'border-stone-200 dark:border-zinc-800 text-stone-400 dark:text-zinc-500 opacity-75 hover:border-rose-400'
                  : 'border-stone-300 dark:border-zinc-800 text-stone-700 dark:text-zinc-300 hover:border-[#111111] dark:hover:border-zinc-500'
              }`}
            >
              <span
                style={{ backgroundColor: swatch.hex }}
                className="w-3 h-3 rounded-full border border-black/20 dark:border-white/25 shrink-0"
              />
              <span className={isOut ? 'line-through' : ''}>{swatch.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
