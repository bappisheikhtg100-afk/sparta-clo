import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import {
  BodyProfile,
  FitLabel,
  FittingGarmentType,
  Garment3DFitDimensions,
  resolveSweaterPalette,
} from './fittingConfig';

import sweaterSideImg from '../assets/images/fitting_sweater_side_1796649077265.jpg';
import sweaterBackImg from '../assets/images/fitting_sweater_back_1796649078997.jpg';
import pantBlackModelImg from '../assets/images/fitting_pant_black_model_1796649077551.jpg';
import pantGrayModelImg from '../assets/images/fitting_pant_gray_model_1796649078335.jpg';
import pantOffwhiteModelImg from '../assets/images/fitting_pant_offwhite_model_1796649079355.jpg';
import pantSideModelImg from '../assets/images/fitting_pant_side_model_1796649078556.jpg';

export type StudioViewAngle = 'front' | 'side' | 'back' | 'blueprint';

interface StudioFittingStageProps {
  garmentType: FittingGarmentType;
  body: BodyProfile;
  fitDims: Garment3DFitDimensions;
  recommendedDims?: Garment3DFitDimensions | null;
  colorHex: string;
  colorName?: string;
  showFitGuides: boolean;
  onToggleFitGuides: (next: boolean) => void;
  activeAngle: StudioViewAngle;
  onChangeAngle: (angle: StudioViewAngle) => void;
  sizeQuickList?: string[];
  outOfStockSizes?: string[];
  onSelectSize?: (size: string) => void;
}

const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');
const productAsset = (path: string) =>
  `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

interface ResolvedStudioAsset {
  src: string;
  alt: string;
  note?: string;
  objectPosition: string;
}

function resolveStudioAsset(
  garmentType: FittingGarmentType,
  colorName: string | undefined,
  angle: Exclude<StudioViewAngle, 'blueprint'>
): ResolvedStudioAsset {
  const c = (colorName || '').trim().toLowerCase();

  if (garmentType === 'sweater') {
    const frontByColor: Record<string, { src: string; label: string }> = {
      white: { src: productAsset('/assets/products/spartan-white.png'), label: 'White' },
      black: { src: productAsset('/assets/products/spartan-black.png'), label: 'Black' },
      'navy blue': { src: productAsset('/assets/products/spartan-navy.png'), label: 'Navy Blue' },
      'red wine': { src: productAsset('/assets/products/spartan-red.png'), label: 'Red Wine' },
    };
    const matchedFront = frontByColor[c] || frontByColor.white;

    if (angle === 'front') {
      return {
        src: matchedFront.src,
        alt: `SPARTA male model wearing Spartan Cable Knit in ${matchedFront.label} (Front view)`,
        objectPosition: '50% 18%',
      };
    }

    if (angle === 'side') {
      return {
        src: sweaterSideImg,
        alt: 'SPARTA male model wearing Spartan Cable Knit in 3/4 side profile',
        objectPosition: '50% 18%',
        note:
          c && c !== 'white'
            ? `Side drape silhouette photographed in White · Switch to Front for ${colorName}`
            : undefined,
      };
    }

    return {
      src: sweaterBackImg,
      alt: 'SPARTA male model wearing Spartan Cable Knit from back view',
      objectPosition: '50% 18%',
      note:
        c && c !== 'white'
          ? `Back knit structure photographed in White · Switch to Front for ${colorName}`
          : undefined,
    };
  }

  // Formal Flare Pants (`sparta-002`)
  if (angle === 'front') {
    if (c === 'gray' || c === 'grey') {
      return {
        src: pantGrayModelImg,
        alt: 'SPARTA male model wearing Spartan Flare Formal Trousers in Gray (Front view)',
        objectPosition: '50% 22%',
      };
    }
    if (c === 'off white' || c === 'off-white') {
      return {
        src: pantOffwhiteModelImg,
        alt: 'SPARTA male model wearing Spartan Flare Formal Trousers in Off White (Front view)',
        objectPosition: '50% 22%',
      };
    }
    if (c === 'white') {
      return {
        src: pantOffwhiteModelImg,
        alt: 'SPARTA male model wearing Spartan Flare Formal Trousers in White / Ivory studio look',
        objectPosition: '50% 22%',
        note: 'On-model proportion preview · Select Tailoring tab to inspect exact White finish',
      };
    }
    return {
      src: pantBlackModelImg,
      alt: 'SPARTA male model wearing Spartan Flare Formal Trousers in Black (Front view)',
      objectPosition: '50% 22%',
    };
  }

  if (angle === 'side') {
    return {
      src: pantSideModelImg,
      alt: 'SPARTA male model wearing Spartan Flare Formal Trousers in 3/4 side profile',
      objectPosition: '50% 22%',
      note:
        c && c !== 'gray' && c !== 'grey'
          ? `Side drape silhouette photographed in Gray · Front & Tailoring show ${colorName}`
          : undefined,
    };
  }

  // `back` slot maps to Garment Tailoring Detail for Trousers (shows exact colorway flat studio cut)
  const detailByColor: Record<string, string> = {
    black: productAsset('/assets/products/flare-black.png'),
    gray: productAsset('/assets/products/flare-gray.png'),
    grey: productAsset('/assets/products/flare-gray.png'),
    white: productAsset('/assets/products/flare-white.png'),
    'off white': productAsset('/assets/products/flare-offwhite.png'),
    'off-white': productAsset('/assets/products/flare-offwhite.png'),
  };

  return {
    src: detailByColor[c] || detailByColor.black,
    alt: `Spartan Flare Formal Trousers tailoring detail in ${colorName || 'Black'}`,
    objectPosition: '50% 50%',
  };
}

function getFitBadgeTone(label: FitLabel): string {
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

export const StudioFittingStage: React.FC<StudioFittingStageProps> = ({
  garmentType,
  body,
  fitDims,
  recommendedDims,
  colorHex,
  colorName,
  showFitGuides,
  onToggleFitGuides,
  activeAngle,
  onChangeAngle,
  sizeQuickList,
  outOfStockSizes,
  onSelectSize,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [activeAngle, garmentType]);

  const asset = useMemo(
    () =>
      activeAngle === 'blueprint'
        ? resolveStudioAsset(garmentType, colorName, 'front')
        : resolveStudioAsset(garmentType, colorName, activeAngle),
    [garmentType, colorName, activeAngle]
  );

  const handleStepZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(2.4, Math.max(1, Number((prev + delta).toFixed(2))));
      if (next <= 1.02) {
        setPan({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1.02 || activeAngle === 'blueprint') return;
    setIsDragging(true);
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    const maxPan = (zoom - 1) * 180;
    setPan({
      x: Math.max(-maxPan, Math.min(maxPan, dragOrigin.current.panX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, dragOrigin.current.panY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragOrigin.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore release failure
    }
  };

  const sweaterPalette = useMemo(
    () => resolveSweaterPalette(colorName, colorHex),
    [colorName, colorHex]
  );

  // Proportional blueprint geometry values driven directly by Size Chart vs BodyProfile
  const blueprintSpec = useMemo(() => {
    if (garmentType === 'sweater') {
      const bodyHalfShoulder = 62 * body.shoulderSpanFactor;
      const bodyHalfChest = 56 * body.chestWidthFactor;
      const bodyHalfWaist = 46 * body.waistWidthFactor;
      const bodyTorsoH = 195 * body.torsoHeightScale;

      const gHalfShoulder = 66 * fitDims.shoulderWidthScale;
      const gHalfChest = 62 * fitDims.chestWidthScale;
      const gHalfWaist = 52 * fitDims.waistWidthScale;
      const gTorsoH = 202 * fitDims.torsoLengthScale;
      const gSleeveReach = 172 * fitDims.sleeveLengthScale;

      const recHalfChest = recommendedDims ? 62 * recommendedDims.chestWidthScale : null;
      const recTorsoH = recommendedDims ? 202 * recommendedDims.torsoLengthScale : null;

      return {
        mode: 'sweater' as const,
        bodyHalfShoulder,
        bodyHalfChest,
        bodyHalfWaist,
        bodyTorsoH,
        gHalfShoulder,
        gHalfChest,
        gHalfWaist,
        gTorsoH,
        gSleeveReach,
        recHalfChest,
        recTorsoH,
      };
    }

    const bodyHalfWaist = 48 * body.waistWidthFactor;
    const bodyHalfHip = 58 * body.hipWidthFactor;
    const bodyLegH = 248 * body.legLengthScale;

    const gHalfWaist = 52 * fitDims.pantWaistScale;
    const gHalfHip = 64 * fitDims.pantHipScale;
    const gHalfThigh = 31 * fitDims.pantThighScale;
    const gHalfHem = 28 * fitDims.pantLegOpeningScale;
    const gOutseamH = 252 * fitDims.pantLengthScale;

    const recHalfWaist = recommendedDims ? 52 * recommendedDims.pantWaistScale : null;
    const recOutseamH = recommendedDims ? 252 * recommendedDims.pantLengthScale : null;

    return {
      mode: 'pant' as const,
      bodyHalfWaist,
      bodyHalfHip,
      bodyLegH,
      gHalfWaist,
      gHalfHip,
      gHalfThigh,
      gHalfHem,
      gOutseamH,
      recHalfWaist,
      recOutseamH,
    };
  }, [garmentType, body, fitDims, recommendedDims]);

  const sweaterEase =
    garmentType === 'sweater' ? fitDims.chestEaseInches : fitDims.waistEaseInches;

  return (
    <div
      ref={stageRef}
      className="relative w-full h-full select-none overflow-hidden bg-[#F3F1EC] dark:bg-[#0D0D10] flex flex-col justify-between"
    >
      {/* Clean Studio Backdrop Subtle Gradient (natural floor shadow illumination, no heavy gradients) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/[0.045] dark:from-white/[0.03] to-transparent"
      />

      {/* TOP STAGE BAR: Quiet Editorial Caption + Quick Size Switch Strip */}
      <div className="relative z-10 px-4 sm:px-6 pt-4 flex items-start justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto">
          <p className="text-[11px] font-medium text-stone-500 dark:text-zinc-400">
            SPARTA Studio · {garmentType === 'sweater' ? 'Spartan Cable Knit' : 'Spartan Flare Formal'}
          </p>
          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
            <span className="text-xs sm:text-sm font-semibold text-[#111111] dark:text-[#F5F4F0]">
              Size {fitDims.size}
            </span>
            <span aria-hidden="true" className="text-stone-400">·</span>
            <span className={`text-xs font-semibold ${getFitBadgeTone(fitDims.fitLabel)}`}>
              {fitDims.fitLabel}
            </span>
            {colorName && (
              <>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span className="text-xs text-stone-600 dark:text-zinc-300">{colorName}</span>
              </>
            )}
          </div>
        </div>

        {/* Desktop quick size preview pills for rapid visual comparison */}
        {sizeQuickList && sizeQuickList.length > 0 && onSelectSize && (
          <div className="hidden xl:flex items-center gap-1 pointer-events-auto bg-[#FAF9F6]/90 dark:bg-[#121216]/90 border border-stone-200/90 dark:border-zinc-800 p-1">
            {sizeQuickList.map((sz) => {
              const isOut = outOfStockSizes?.includes(sz);
              const isCurrent = sz === fitDims.size;
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={isOut}
                  onClick={() => onSelectSize(sz)}
                  className={`px-2.5 py-1 text-[11px] font-mono transition-colors ${
                    isOut
                      ? 'text-stone-400 dark:text-zinc-600 line-through cursor-not-allowed'
                      : isCurrent
                      ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A] font-semibold cursor-pointer'
                      : 'text-stone-600 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 cursor-pointer'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* CENTER STAGE VIEWPORT */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onDoubleClick={handleResetView}
        className={`relative flex-1 min-h-0 flex items-center justify-center px-3 sm:px-8 pt-2 pb-16 overflow-hidden ${
          activeAngle !== 'blueprint' && zoom > 1.02
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-default'
        }`}
      >
        {activeAngle !== 'blueprint' ? (
          <div className="relative h-full w-full max-w-[540px] flex items-center justify-center">
            <div
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: isDragging
                  ? 'none'
                  : 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
              className="relative h-full w-full flex items-center justify-center will-change-transform"
            >
              <img
                src={asset.src}
                alt={asset.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                style={{ objectPosition: asset.objectPosition }}
                className={`h-full w-full ${
                  activeAngle === 'back' && garmentType === 'pant'
                    ? 'object-contain p-4 sm:p-8'
                    : 'object-contain'
                } drop-shadow-[0_14px_28px_rgba(0,0,0,0.08)]`}
              />

              {/* Subtle Calibrated Architectural Dimension Guides synced live to selected size & body */}
              {showFitGuides && activeAngle === 'front' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {garmentType === 'sweater' ? (
                    <div
                      style={{
                        width: `${Math.round(138 * fitDims.chestWidthScale)}px`,
                        height: `${Math.round(166 * fitDims.torsoLengthScale)}px`,
                        marginTop: '-68px',
                      }}
                      className="relative border-x border-dashed border-[#111111]/35 dark:border-white/35 transition-all duration-300 ease-out"
                    >
                      {/* Shoulder / Chest Width Callout */}
                      <div className="absolute -top-3 inset-x-0 flex items-center justify-between text-[10px] font-mono tabular-nums text-[#111111] dark:text-[#F5F4F0]">
                        <span className="h-2 w-px bg-current" />
                        <span className="bg-[#F3F1EC]/92 dark:bg-[#0D0D10]/92 px-1.5 py-0.5 border border-stone-300/80 dark:border-zinc-700 whitespace-nowrap">
                          {fitDims.chartMetrics[0]?.value} Chest ({sweaterEase >= 0 ? `+${sweaterEase}"` : `${sweaterEase}"`})
                        </span>
                        <span className="h-2 w-px bg-current" />
                      </div>

                      {/* Hem Length Horizon */}
                      <div className="absolute bottom-0 inset-x-0 border-b border-dashed border-[#5E1924]/55 dark:border-rose-400/55 flex justify-end">
                        <span className="translate-y-full mt-1 bg-[#F3F1EC]/92 dark:bg-[#0D0D10]/92 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[#5E1924] dark:text-rose-300 border border-stone-300/80 dark:border-zinc-700 whitespace-nowrap">
                          Length {fitDims.chartMetrics[2]?.value}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        width: `${Math.round(118 * fitDims.pantWaistScale)}px`,
                        height: `${Math.round(218 * fitDims.pantLengthScale)}px`,
                        marginTop: '112px',
                      }}
                      className="relative border-t border-dashed border-[#111111]/45 dark:border-white/45 transition-all duration-300 ease-out"
                    >
                      <div className="absolute -top-6 inset-x-0 flex justify-center">
                        <span className="bg-[#F3F1EC]/92 dark:bg-[#0D0D10]/92 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[#111111] dark:text-[#F5F4F0] border border-stone-300/80 dark:border-zinc-700 whitespace-nowrap">
                          Waist {fitDims.chartMetrics[0]?.value} ({sweaterEase >= 0 ? `+${sweaterEase}"` : `${sweaterEase}"`})
                        </span>
                      </div>
                      <div
                        style={{
                          width: `${Math.round(126 * fitDims.pantLegOpeningScale)}px`,
                        }}
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 border-b border-dashed border-[#5E1924]/60 dark:border-rose-400/60 flex justify-center transition-all duration-300 ease-out"
                      >
                        <span className="translate-y-full mt-1 bg-[#F3F1EC]/92 dark:bg-[#0D0D10]/92 px-1.5 py-0.5 text-[10px] font-mono tabular-nums text-[#5E1924] dark:text-rose-300 border border-stone-300/80 dark:border-zinc-700 whitespace-nowrap">
                          {fitDims.chartMetrics[1]?.value} Opening · {fitDims.chartMetrics[2]?.value} Len
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {asset.note && (
              <p className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 bg-[#FAF9F6]/90 dark:bg-[#121216]/90 border border-stone-200/80 dark:border-zinc-800 px-3 py-1 text-[10px] text-stone-600 dark:text-zinc-300 whitespace-nowrap max-w-[92%] truncate">
                {asset.note}
              </p>
            )}
          </div>
        ) : (
          /* PROPORTIONAL FIT BLUEPRINT VISUALIZER: Smooth real-time garment silhouette scaling across sizes */
          <div className="w-full h-full max-w-[440px] flex flex-col items-center justify-center px-4">
            <div className="w-full max-h-full aspect-[4/5] flex flex-col items-center justify-center relative">
              <svg
                viewBox="0 0 360 400"
                className="w-full h-full max-h-[380px] overflow-visible"
                role="img"
                aria-label={`Proportional fit silhouette for Size ${fitDims.size}`}
              >
                {blueprintSpec.mode === 'sweater' ? (
                  <g transform="translate(180, 46)">
                    {/* Body Torso Frame Reference */}
                    <path
                      d={`
                        M ${-22} 0
                        L ${-blueprintSpec.bodyHalfShoulder} 22
                        L ${-blueprintSpec.bodyHalfChest} 84
                        L ${-blueprintSpec.bodyHalfWaist} ${blueprintSpec.bodyTorsoH}
                        L ${blueprintSpec.bodyHalfWaist} ${blueprintSpec.bodyTorsoH}
                        L ${blueprintSpec.bodyHalfChest} 84
                        L ${blueprintSpec.bodyHalfShoulder} 22
                        L ${22} 0 Z
                      `}
                      fill="none"
                      stroke="currentColor"
                      className="text-stone-400/70 dark:text-zinc-600 transition-all duration-300"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />

                    {/* Recommended Size Ghost Outline (if inspecting another size) */}
                    {blueprintSpec.recHalfChest !== null &&
                      blueprintSpec.recTorsoH !== null &&
                      recommendedDims &&
                      recommendedDims.size !== fitDims.size && (
                        <path
                          d={`
                            M ${-24} -4
                            L ${-blueprintSpec.recHalfChest * 1.07} 22
                            L ${-blueprintSpec.recHalfChest} 86
                            L ${-blueprintSpec.recHalfChest * 0.85} ${blueprintSpec.recTorsoH}
                            L ${blueprintSpec.recHalfChest * 0.85} ${blueprintSpec.recTorsoH}
                            L ${blueprintSpec.recHalfChest} 86
                            L ${blueprintSpec.recHalfChest * 1.07} 22
                            L ${24} -4 Z
                          `}
                          fill="none"
                          stroke="#5E1924"
                          strokeOpacity="0.45"
                          strokeWidth="1.2"
                          strokeDasharray="2 3"
                          className="transition-all duration-300"
                        />
                      )}

                    {/* Selected Size Spartan Cable Knit Drape Silhouette */}
                    <path
                      d={`
                        M ${-25} -6
                        L ${-blueprintSpec.gHalfShoulder} 20
                        L ${-blueprintSpec.gHalfShoulder - 34} ${20 + blueprintSpec.gSleeveReach * 0.88}
                        L ${-blueprintSpec.gHalfShoulder - 12} ${26 + blueprintSpec.gSleeveReach * 0.90}
                        L ${-blueprintSpec.gHalfChest} 92
                        L ${-blueprintSpec.gHalfWaist} ${blueprintSpec.gTorsoH}
                        L ${blueprintSpec.gHalfWaist} ${blueprintSpec.gTorsoH}
                        L ${blueprintSpec.gHalfChest} 92
                        L ${blueprintSpec.gHalfShoulder + 12} ${26 + blueprintSpec.gSleeveReach * 0.90}
                        L ${blueprintSpec.gHalfShoulder + 34} ${20 + blueprintSpec.gSleeveReach * 0.88}
                        L ${blueprintSpec.gHalfShoulder} 20
                        L ${25} -6
                        L 0 58 Z
                      `}
                      fill={sweaterPalette.yarnHex}
                      fillOpacity="0.34"
                      stroke="currentColor"
                      className="text-[#111111] dark:text-[#F5F4F0] transition-all duration-300 ease-out"
                      strokeWidth="2"
                    />

                    {/* Ribbed Hem Line & Open V Zipper Callout */}
                    <line
                      x1="0"
                      y1="-6"
                      x2="0"
                      y2="78"
                      stroke="currentColor"
                      className="text-stone-600 dark:text-zinc-300"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={-blueprintSpec.gHalfWaist}
                      y1={blueprintSpec.gTorsoH - 18}
                      x2={blueprintSpec.gHalfWaist}
                      y2={blueprintSpec.gTorsoH - 18}
                      stroke="currentColor"
                      className="text-stone-500/70 dark:text-zinc-400/70"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />

                    {/* Dimension Annotations */}
                    <text
                      x="0"
                      y={blueprintSpec.gTorsoH + 26}
                      textAnchor="middle"
                      className="fill-[#111111] dark:fill-[#F5F4F0] text-[11px] font-mono"
                    >
                      Size {fitDims.size} · {fitDims.chartMetrics[0]?.value} Chest · {fitDims.chartMetrics[2]?.value} Length
                    </text>
                  </g>
                ) : (
                  <g transform="translate(180, 38)">
                    {/* Body Waist & Hip Reference Frame */}
                    <path
                      d={`
                        M ${-blueprintSpec.bodyHalfWaist} 0
                        L ${-blueprintSpec.bodyHalfHip} 54
                        L ${-blueprintSpec.bodyHalfHip * 0.9} ${blueprintSpec.bodyLegH}
                        L -12 ${blueprintSpec.bodyLegH}
                        L 0 76
                        L 12 ${blueprintSpec.bodyLegH}
                        L ${blueprintSpec.bodyHalfHip * 0.9} ${blueprintSpec.bodyLegH}
                        L ${blueprintSpec.bodyHalfHip} 54
                        L ${blueprintSpec.bodyHalfWaist} 0 Z
                      `}
                      fill="none"
                      stroke="currentColor"
                      className="text-stone-400/70 dark:text-zinc-600 transition-all duration-300"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />

                    {/* Recommended Size Ghost Waist/Outseam Outline */}
                    {blueprintSpec.recHalfWaist !== null &&
                      blueprintSpec.recOutseamH !== null &&
                      recommendedDims &&
                      recommendedDims.size !== fitDims.size && (
                        <rect
                          x={-blueprintSpec.recHalfWaist}
                          y={-4}
                          width={blueprintSpec.recHalfWaist * 2}
                          height={blueprintSpec.recOutseamH + 4}
                          fill="none"
                          stroke="#5E1924"
                          strokeOpacity="0.42"
                          strokeWidth="1.2"
                          strokeDasharray="2 3"
                          className="transition-all duration-300"
                        />
                      )}

                    {/* Selected Size Double-Pleat Flare Trouser Silhouette */}
                    <path
                      d={`
                        M ${-blueprintSpec.gHalfWaist} 0
                        L ${-blueprintSpec.gHalfHip} 58
                        L ${-blueprintSpec.gHalfHip * 0.93} 145
                        L ${-blueprintSpec.gHalfThigh - blueprintSpec.gHalfHem * 0.9} ${blueprintSpec.gOutseamH}
                        L ${-8} ${blueprintSpec.gOutseamH}
                        L 0 80
                        L 8 ${blueprintSpec.gOutseamH}
                        L ${blueprintSpec.gHalfThigh + blueprintSpec.gHalfHem * 0.9} ${blueprintSpec.gOutseamH}
                        L ${blueprintSpec.gHalfHip * 0.93} 145
                        L ${blueprintSpec.gHalfHip} 58
                        L ${blueprintSpec.gHalfWaist} 0 Z
                      `}
                      fill={colorHex || '#151517'}
                      fillOpacity="0.28"
                      stroke="currentColor"
                      className="text-[#111111] dark:text-[#F5F4F0] transition-all duration-300 ease-out"
                      strokeWidth="2"
                    />

                    {/* Center Pressed Crease Lines */}
                    <line
                      x1={-blueprintSpec.gHalfWaist * 0.45}
                      y1="16"
                      x2={-(8 + blueprintSpec.gHalfHem * 0.55)}
                      y2={blueprintSpec.gOutseamH}
                      stroke="currentColor"
                      className="text-stone-500/75 dark:text-zinc-400/75"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1={blueprintSpec.gHalfWaist * 0.45}
                      y1="16"
                      x2={8 + blueprintSpec.gHalfHem * 0.55}
                      y2={blueprintSpec.gOutseamH}
                      stroke="currentColor"
                      className="text-stone-500/75 dark:text-zinc-400/75"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />

                    <text
                      x="0"
                      y={blueprintSpec.gOutseamH + 28}
                      textAnchor="middle"
                      className="fill-[#111111] dark:fill-[#F5F4F0] text-[11px] font-mono"
                    >
                      Size {fitDims.size} · {fitDims.chartMetrics[0]?.value} Waist · {fitDims.chartMetrics[1]?.value} Hem · {fitDims.chartMetrics[2]?.value} Outseam
                    </text>
                  </g>
                )}
              </svg>

              {/* Blueprint Legend */}
              <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-stone-600 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0 border-t-2 border-[#111111] dark:border-[#F5F4F0]" />
                  <span>Size {fitDims.size} Cut</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0 border-t border-dashed border-stone-400 dark:border-zinc-500" />
                  <span>Your Est. Frame ({body.heightCm}cm, {body.weightKg}kg)</span>
                </span>
                {recommendedDims && recommendedDims.size !== fitDims.size && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-0 border-t border-dotted border-[#5E1924]" />
                    <span>Rec. {recommendedDims.size}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM STUDIO CONTROLS DOCK: Angles, Zoom, Guides */}
      <div className="relative z-10 px-3 pb-3.5 flex flex-col items-center gap-1.5">
        <div className="bg-[#FAF9F6]/95 dark:bg-[#111115]/95 border border-stone-200/90 dark:border-zinc-800 px-2 py-1.5 flex flex-wrap items-center justify-center gap-1 shadow-xs max-w-full">
          {(
            [
              { key: 'front', label: 'Front' },
              { key: 'side', label: 'Side' },
              {
                key: 'back',
                label: garmentType === 'sweater' ? 'Back' : 'Tailoring',
              },
              { key: 'blueprint', label: 'Fit Compare' },
            ] as const
          ).map((tab) => {
            const active = activeAngle === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChangeAngle(tab.key)}
                className={`px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#111111] text-[#FAF9F6] dark:bg-[#F5F4F0] dark:text-[#08080A]'
                    : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          {activeAngle === 'front' && (
            <>
              <span
                aria-hidden="true"
                className="hidden sm:inline-block w-px h-4 bg-stone-300 dark:bg-zinc-700 mx-0.5"
              />
              <button
                type="button"
                onClick={() => onToggleFitGuides(!showFitGuides)}
                title="Toggle calibrated fit measurement guides"
                className={`px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap cursor-pointer inline-flex items-center gap-1 transition-colors ${
                  showFitGuides
                    ? 'bg-[#5E1924] text-[#FAF9F6]'
                    : 'text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                <Ruler className="w-3 h-3" />
                <span>Guides</span>
              </button>
            </>
          )}

          {activeAngle !== 'blueprint' && (
            <>
              <span
                aria-hidden="true"
                className="hidden sm:inline-block w-px h-4 bg-stone-300 dark:bg-zinc-700 mx-0.5"
              />
              <button
                type="button"
                onClick={() => handleStepZoom(-0.35)}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                title="Zoom Out"
                className="p-1.5 text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono tabular-nums text-[10px] text-stone-500 dark:text-zinc-400 px-1 min-w-[34px] text-center">
                {zoom.toFixed(1)}×
              </span>
              <button
                type="button"
                onClick={() => handleStepZoom(0.35)}
                disabled={zoom >= 2.4}
                aria-label="Zoom in"
                title="Zoom In"
                className="p-1.5 text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom > 1.02 && (
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset zoom"
                  title="Reset View"
                  className="p-1.5 text-stone-700 dark:text-zinc-300 hover:bg-stone-200/60 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>

        <p className="hidden sm:flex items-center gap-1.5 text-[10px] text-stone-500 dark:text-zinc-500">
          <Sparkles className="w-2.5 h-2.5 opacity-70" />
          <span>
            {activeAngle === 'blueprint'
              ? 'Proportional pattern comparison against height & weight estimate (not a cloth-physics scan)'
              : zoom > 1.02
              ? 'Drag to inspect stitch texture & tailoring · Double-click to reset'
              : 'Real studio lookbook preview paired with measurement-based size analysis'}
          </span>
        </p>
      </div>
    </div>
  );
};
