import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Check,
  ShoppingBag,
  ChevronUp,
  ChevronDown,
  SlidersHorizontal,
} from 'lucide-react';
import { ColorSwatch, Product } from '../types/store';
import { formatBDT, getDisplayPrice } from '../data/storeData';
import {
  StudioFittingStage,
  StudioViewAngle,
} from './StudioFittingStage';
import { MeasurementInput } from './MeasurementInput';
import { SizeRecommendation } from './SizeRecommendation';
import { FitComparison } from './FitComparison';
import { ColorSelector } from './ColorSelector';
import {
  CustomerMeasurements,
  estimateBodyProfile,
  evaluatePantFit,
  evaluateSweaterFit,
  FittingGarmentType,
  PANT_MISSING_MEASUREMENT_CONFIG,
  recommendGarmentSize,
  SWEATER_MISSING_MEASUREMENT_CONFIG,
} from './fittingConfig';

interface VirtualFittingRoomProps {
  product: Product;
  garmentType: FittingGarmentType;
  initialSize: string;
  initialColor?: string;
  measurements: CustomerMeasurements;
  onMeasurementsChange: (next: CustomerMeasurements) => void;
  onClose: () => void;
  onConfirmSelection: (payload: {
    size: string;
    color?: string;
    addToBag: boolean;
  }) => void;
}

export const VirtualFittingRoom: React.FC<VirtualFittingRoomProps> = ({
  product,
  garmentType,
  initialSize,
  initialColor,
  measurements,
  onMeasurementsChange,
  onClose,
  onConfirmSelection,
}) => {
  const recommendation = useMemo(
    () => recommendGarmentSize(product, garmentType, measurements),
    [product, garmentType, measurements]
  );

  const outOfStockSet = useMemo(
    () => new Set(product.outOfStockSizes || []),
    [product.outOfStockSizes]
  );

  const [hasManualSize, setHasManualSize] = useState<boolean>(() => {
    return Boolean(initialSize && !outOfStockSet.has(initialSize));
  });

  const [activeSize, setActiveSize] = useState<string>(() => {
    if (initialSize && product.sizes.includes(initialSize) && !outOfStockSet.has(initialSize)) {
      return initialSize;
    }
    return (
      recommendation.recommendedSize ||
      product.sizes.find((s) => !outOfStockSet.has(s)) ||
      product.sizes[0] ||
      'M'
    );
  });

  useEffect(() => {
    if (!hasManualSize && recommendation.recommendedSize) {
      setActiveSize(recommendation.recommendedSize);
    }
  }, [hasManualSize, recommendation.recommendedSize]);

  const [activeColorName, setActiveColorName] = useState<string | undefined>(() => {
    if (initialColor && product.colors?.some((c) => c.name === initialColor)) {
      return initialColor;
    }
    return (
      product.colors?.find((c) => c.inStock !== false)?.name ||
      product.colors?.[0]?.name
    );
  });

  const [activeAngle, setActiveAngle] = useState<StudioViewAngle>('front');
  const [showFitGuides, setShowFitGuides] = useState<boolean>(true);
  const [isMobileSheetExpanded, setIsMobileSheetExpanded] = useState<boolean>(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const bodyProfile = useMemo(
    () =>
      estimateBodyProfile(
        measurements.heightCm,
        measurements.weightKg,
        measurements.bodyBuild || 'regular'
      ),
    [measurements.heightCm, measurements.weightKg, measurements.bodyBuild]
  );

  const activeFitDims = useMemo(() => {
    if (recommendation.fitBySize[activeSize]) {
      return recommendation.fitBySize[activeSize];
    }
    return garmentType === 'sweater'
      ? evaluateSweaterFit(activeSize, bodyProfile)
      : evaluatePantFit(activeSize, bodyProfile);
  }, [recommendation.fitBySize, activeSize, garmentType, bodyProfile]);

  const recommendedFitDims = useMemo(() => {
    if (!recommendation.recommendedSize) return null;
    return recommendation.fitBySize[recommendation.recommendedSize] || null;
  }, [recommendation.recommendedSize, recommendation.fitBySize]);

  const activeSwatch: ColorSwatch | undefined = useMemo(
    () => product.colors?.find((c) => c.name === activeColorName),
    [product.colors, activeColorName]
  );

  const activeColorHex = useMemo(() => {
    if (activeSwatch?.hex) return activeSwatch.hex;
    return garmentType === 'sweater' ? '#EFECE4' : '#151517';
  }, [activeSwatch, garmentType]);

  const { price } = getDisplayPrice(product, activeSize || undefined);
  const isProductInStock = product.stock === 'in-stock';
  const isColorOutOfStock = activeSwatch?.inStock === false;
  const isSizeOutOfStock = outOfStockSet.has(activeSize);
  const canConfirmPurchase = isProductInStock && !isColorOutOfStock && !isSizeOutOfStock;

  const handleSelectManualSize = (size: string) => {
    setHasManualSize(true);
    setActiveSize(size);
  };

  const handleApplyRecommended = (size: string) => {
    setHasManualSize(false);
    setActiveSize(size);
  };

  const handleColorSelect = (swatch: ColorSwatch) => {
    setActiveColorName(swatch.name);
  };

  const missingSpecNote =
    garmentType === 'sweater'
      ? SWEATER_MISSING_MEASUREMENT_CONFIG.note
      : PANT_MISSING_MEASUREMENT_CONFIG.note;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`SPARTA Virtual Fitting Room — ${product.name}`}
      className="fixed inset-0 z-50 bg-[#FAF9F6] dark:bg-[#08080A] flex flex-col lg:flex-row overflow-hidden"
    >
      {/* MODEL STUDIO PRESENTATION STAGE (Left 56% desktop, flexible top stage mobile) */}
      <div className="relative flex-1 lg:flex-none lg:w-[56%] h-full min-h-0 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-zinc-800/80 overflow-hidden">
        <StudioFittingStage
          garmentType={garmentType}
          body={bodyProfile}
          fitDims={activeFitDims}
          recommendedDims={recommendedFitDims}
          colorHex={activeColorHex}
          colorName={activeColorName}
          showFitGuides={showFitGuides}
          onToggleFitGuides={setShowFitGuides}
          activeAngle={activeAngle}
          onChangeAngle={setActiveAngle}
          sizeQuickList={product.sizes}
          outOfStockSizes={product.outOfStockSizes}
          onSelectSize={handleSelectManualSize}
        />

        {/* Mobile Close Floating Trigger (keeps model area completely uncluttered) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Virtual Fitting Studio"
          className="lg:hidden absolute top-3.5 right-3.5 z-20 min-h-[40px] min-w-[40px] bg-[#FAF9F6]/92 dark:bg-[#111115]/92 border border-stone-300/90 dark:border-zinc-700 text-[#111111] dark:text-[#F5F4F0] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* DESKTOP EDITORIAL FITTING PANEL (Right 44%) */}
      <div className="hidden lg:flex lg:w-[44%] h-full min-h-0 flex-col bg-[#FAF9F6] dark:bg-[#09090C]">
        <div className="px-8 py-5 border-b border-stone-200 dark:border-zinc-800/80 flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              {product.category} · Virtual Fitting Studio
            </p>
            <div className="flex items-baseline gap-3 mt-1 flex-wrap">
              <h2 className="font-display text-3xl font-normal text-[#111111] dark:text-[#F5F4F0] leading-none">
                {product.name}
              </h2>
              <span className="font-mono tabular-nums text-sm text-stone-600 dark:text-zinc-300">
                {formatBDT(price)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Virtual Fitting Studio"
            className="min-h-[40px] min-w-[40px] border border-stone-300 dark:border-zinc-700 flex items-center justify-center text-stone-600 dark:text-zinc-300 hover:border-[#111111] dark:hover:border-white hover:text-[#111111] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Single Clean Scrollable Salon */}
        <div className="flex-1 min-h-0 overflow-y-auto px-8 py-6 space-y-6">
          <MeasurementInput
            measurements={measurements}
            onChange={onMeasurementsChange}
          />

          <SizeRecommendation
            recommendation={recommendation}
            activeSize={activeSize}
            onApplyRecommended={handleApplyRecommended}
          />

          <FitComparison
            sizes={product.sizes}
            outOfStockSizes={product.outOfStockSizes || []}
            activeSize={activeSize}
            recommendedSize={recommendation.recommendedSize}
            fitBySize={recommendation.fitBySize}
            garmentType={garmentType}
            isBlueprintActive={activeAngle === 'blueprint'}
            onToggleBlueprint={() =>
              setActiveAngle((prev) => (prev === 'blueprint' ? 'front' : 'blueprint'))
            }
            onSelectSize={handleSelectManualSize}
          />

          {product.colors && product.colors.length > 0 && (
            <ColorSelector
              colors={product.colors}
              activeColorName={activeColorName}
              onSelectColor={handleColorSelect}
            />
          )}

          <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-500 pt-2 border-t border-stone-200 dark:border-zinc-800/80">
            {missingSpecNote}
          </p>
        </div>

        {/* Sticky Desktop Purchase Footer */}
        <div className="px-8 py-4 border-t border-stone-200 dark:border-zinc-800/80 bg-[#FAF9F6] dark:bg-[#0B0B0E] shrink-0 space-y-2.5">
          {!canConfirmPurchase && (
            <p className="text-[11px] font-medium text-rose-700 dark:text-rose-400">
              {!isProductInStock
                ? 'This piece is currently unavailable for ordering, though fit preview remains active.'
                : isColorOutOfStock
                ? `${activeColorName} is stocked out — select an available colorway above.`
                : `Size ${activeSize} is stocked out — select an available size.`}
            </p>
          )}

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() =>
                onConfirmSelection({
                  size: activeSize,
                  color: activeColorName,
                  addToBag: false,
                })
              }
              className="flex-1 min-h-[46px] px-4 py-2.5 border border-[#111111] dark:border-[#F5F4F0] text-xs font-medium text-[#111111] dark:text-[#F5F4F0] hover:bg-[#111111] hover:text-[#FAF9F6] dark:hover:bg-[#F5F4F0] dark:hover:text-[#08080A] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Select Size {activeSize}</span>
            </button>

            <button
              type="button"
              disabled={!canConfirmPurchase}
              onClick={() =>
                onConfirmSelection({
                  size: activeSize,
                  color: activeColorName,
                  addToBag: true,
                })
              }
              className={`flex-[1.35] min-h-[46px] px-5 py-2.5 text-xs font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-opacity ${
                canConfirmPurchase
                  ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A] hover:opacity-85 cursor-pointer'
                  : 'bg-stone-200 dark:bg-zinc-800 text-stone-500 dark:text-zinc-500 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Bag · {formatBDT(price)}</span>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM-SHEET FITTING DRAWER (< lg): Compact Peek & Smooth Full Expansion */}
      <div
        className={`lg:hidden relative z-20 flex flex-col bg-[#FAF9F6] dark:bg-[#0B0B0E] border-t border-stone-200 dark:border-zinc-800 rounded-t-2xl shadow-[0_-12px_36px_rgba(0,0,0,0.12)] transition-[height] duration-300 ease-out shrink-0 ${
          isMobileSheetExpanded ? 'h-[66svh]' : 'h-auto'
        }`}
      >
        {/* Bottom-Sheet Drag Handle / Expand Trigger */}
        <button
          type="button"
          onClick={() => setIsMobileSheetExpanded((prev) => !prev)}
          aria-expanded={isMobileSheetExpanded}
          className="w-full pt-2.5 pb-2 px-4 flex flex-col items-center gap-1.5 cursor-pointer shrink-0"
        >
          <span className="w-10 h-1 rounded-full bg-stone-300 dark:bg-zinc-700" />
          <div className="w-full flex items-center justify-between gap-2 text-left">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#111111] dark:text-[#F5F4F0] truncate">
                {recommendation.recommendedSize
                  ? `Recommended: Size ${recommendation.recommendedSize}`
                  : product.name}
                <span className="font-normal text-stone-500 dark:text-zinc-400">
                  {' '}
                  · {measurements.heightCm} cm, {measurements.weightKg} kg
                </span>
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-600 dark:text-zinc-300 whitespace-nowrap shrink-0">
              <SlidersHorizontal className="w-3 h-3" />
              <span>{isMobileSheetExpanded ? 'Collapse' : 'Adjust Fit'}</span>
              {isMobileSheetExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" />
              )}
            </span>
          </div>
        </button>

        {/* Peek Quick Bar: Instant Size + Color Switchers even when sheet is collapsed */}
        {!isMobileSheetExpanded && (
          <div className="px-4 pb-2.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 shrink-0">
              {product.sizes.map((size) => {
                const isOut = outOfStockSet.has(size);
                const isSelected = activeSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isOut}
                    onClick={() => !isOut && handleSelectManualSize(size)}
                    className={`min-h-[34px] min-w-[38px] px-2.5 border text-xs font-mono transition-colors ${
                      isOut
                        ? 'border-stone-200 dark:border-zinc-800 text-stone-400 line-through cursor-not-allowed'
                        : isSelected
                        ? 'border-[#111111] bg-[#111111] text-[#FAF9F6] dark:border-[#F5F4F0] dark:bg-[#F5F4F0] dark:text-[#08080A] font-semibold'
                        : 'border-stone-300 dark:border-zinc-800 text-[#111111] dark:text-zinc-200'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {product.colors && product.colors.length > 0 && (
              <div className="flex items-center gap-1.5 pl-2 border-l border-stone-200 dark:border-zinc-800 shrink-0">
                {product.colors.map((sw) => {
                  const isSelected = activeColorName === sw.name;
                  return (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => handleColorSelect(sw)}
                      aria-label={`Color ${sw.name}`}
                      style={{ backgroundColor: sw.hex }}
                      className={`w-6 h-6 rounded-full border transition-transform ${
                        isSelected
                          ? 'ring-2 ring-[#111111] dark:ring-[#F5F4F0] ring-offset-2 ring-offset-[#FAF9F6] dark:ring-offset-[#0B0B0E] scale-105'
                          : 'border-black/25 dark:border-white/25'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Expanded Mobile Fitting Scroll Content */}
        {isMobileSheetExpanded && (
          <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-5 border-t border-stone-200/80 dark:border-zinc-800/80 pt-4">
            <MeasurementInput
              measurements={measurements}
              onChange={onMeasurementsChange}
            />

            <SizeRecommendation
              recommendation={recommendation}
              activeSize={activeSize}
              onApplyRecommended={handleApplyRecommended}
            />

            <FitComparison
              sizes={product.sizes}
              outOfStockSizes={product.outOfStockSizes || []}
              activeSize={activeSize}
              recommendedSize={recommendation.recommendedSize}
              fitBySize={recommendation.fitBySize}
              garmentType={garmentType}
              isBlueprintActive={activeAngle === 'blueprint'}
              onToggleBlueprint={() =>
                setActiveAngle((prev) => (prev === 'blueprint' ? 'front' : 'blueprint'))
              }
              onSelectSize={handleSelectManualSize}
            />

            {product.colors && product.colors.length > 0 && (
              <ColorSelector
                colors={product.colors}
                activeColorName={activeColorName}
                onSelectColor={handleColorSelect}
              />
            )}

            <p className="text-[11px] leading-relaxed text-stone-500 dark:text-zinc-500 pt-2 border-t border-stone-200 dark:border-zinc-800/80">
              {missingSpecNote}
            </p>
          </div>
        )}

        {/* Sticky Mobile Action Bar */}
        <div className="px-4 py-3 border-t border-stone-200 dark:border-zinc-800 bg-[#FAF9F6] dark:bg-[#0B0B0E] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onConfirmSelection({
                size: activeSize,
                color: activeColorName,
                addToBag: false,
              })
            }
            className="min-h-[44px] px-3.5 border border-[#111111] dark:border-[#F5F4F0] text-xs font-medium text-[#111111] dark:text-[#F5F4F0] whitespace-nowrap cursor-pointer"
          >
            Select {activeSize}
          </button>

          <button
            type="button"
            disabled={!canConfirmPurchase}
            onClick={() =>
              onConfirmSelection({
                size: activeSize,
                color: activeColorName,
                addToBag: true,
              })
            }
            className={`flex-1 min-h-[44px] px-4 text-xs font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap ${
              canConfirmPurchase
                ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A] cursor-pointer'
                : 'bg-stone-200 dark:bg-zinc-800 text-stone-500 dark:text-zinc-500 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {canConfirmPurchase ? `Add to Bag · ${formatBDT(price)}` : 'Unavailable'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VirtualFittingRoom;
