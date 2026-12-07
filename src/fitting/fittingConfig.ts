import { Product } from '../types/store';

export type FittingGarmentType = 'sweater' | 'pant';
export type FitPreference = 'slim' | 'regular' | 'relaxed';
export type BodyBuildType = 'lean' | 'athletic' | 'regular' | 'broad';

export type FitLabel =
  | 'Too Small'
  | 'Slim Fit'
  | 'Regular Fit'
  | 'Relaxed Fit'
  | 'Oversized Fit';

export interface CustomerMeasurements {
  heightCm: number;
  weightKg: number;
  fitPreference: FitPreference;
  bodyBuild?: BodyBuildType;
}

export interface BodyProfile {
  heightCm: number;
  weightKg: number;
  bodyBuild: BodyBuildType;
  bmi: number;
  /** Approximate anthropometric estimates in inches (derived from height, weight, and build preset) */
  chestInches: number;
  waistInches: number;
  hipInches: number;
  shoulderWidthInches: number;
  inseamInches: number;
  sleeveNeededInches: number;
  /** Anatomically decoupled 3D morphological scalars (prevents distorted skull/limb stretching) */
  heightScale: number; // heightCm / 176 reference model
  headScale: number; // subtle cranial growth only
  torsoHeightScale: number;
  legLengthScale: number;
  armLengthScale: number;
  chestWidthFactor: number;
  chestDepthFactor: number;
  waistWidthFactor: number;
  waistDepthFactor: number;
  hipWidthFactor: number;
  thighFactor: number;
  calfFactor: number;
  shoulderSpanFactor: number;
  armGirthFactor: number;
}

export interface SweaterChartEntry {
  size: string;
  chestMinIn: number;
  chestMaxIn: number;
  waistMinIn: number;
  waistMaxIn: number;
  lengthIn: number;
  source: 'product-size-chart';
}

export interface PantChartEntry {
  size: string;
  waistIn: number;
  legOpeningIn: number;
  lengthIn: number;
  source: 'product-size-chart';
}

/**
 * Actual Upperwear / Sweater measurements from SPARTA's Size Guide.
 */
export const SPARTA_SWEATER_SIZE_CHART: Record<string, SweaterChartEntry> = {
  S: { size: 'S', chestMinIn: 38, chestMaxIn: 40, waistMinIn: 29, waistMaxIn: 30, lengthIn: 26.5, source: 'product-size-chart' },
  M: { size: 'M', chestMinIn: 40, chestMaxIn: 42, waistMinIn: 31, waistMaxIn: 32, lengthIn: 27.5, source: 'product-size-chart' },
  L: { size: 'L', chestMinIn: 42, chestMaxIn: 44, waistMinIn: 33, waistMaxIn: 34, lengthIn: 28.5, source: 'product-size-chart' },
  XL: { size: 'XL', chestMinIn: 44, chestMaxIn: 46, waistMinIn: 35, waistMaxIn: 36, lengthIn: 29.5, source: 'product-size-chart' },
};

export const SWEATER_MISSING_MEASUREMENT_CONFIG = {
  hasMeasuredShoulderWidth: false,
  hasMeasuredSleeveLength: false,
  note: 'Shoulder width and sleeve length are not specified on SPARTA’s sweater chart and are graded proportionally from chest circumference and garment length.',
  shoulderToChestRatio: 0.435,
  sleeveToLengthRatio: 0.905,
} as const;

/**
 * Actual Formal Flare Pant measurements from SPARTA's Size Chart (in inches).
 */
export const SPARTA_FORMAL_PANT_SIZE_CHART: Record<string, PantChartEntry> = {
  M: { size: 'M', waistIn: 30, legOpeningIn: 19, lengthIn: 40, source: 'product-size-chart' },
  L: { size: 'L', waistIn: 32, legOpeningIn: 20, lengthIn: 40, source: 'product-size-chart' },
  XL: { size: 'XL', waistIn: 34, legOpeningIn: 20, lengthIn: 40, source: 'product-size-chart' },
  XXL: { size: 'XXL', waistIn: 36, legOpeningIn: 20, lengthIn: 40, source: 'product-size-chart' },
  XXXL: { size: 'XXXL', waistIn: 38, legOpeningIn: 20, lengthIn: 41, source: 'product-size-chart' },
};

export const PANT_MISSING_MEASUREMENT_CONFIG = {
  hasMeasuredHipWidth: false,
  hasMeasuredThighWidth: false,
  note: 'Hip and upper-thigh circumferences are not listed on the Formal Flare Pant chart and are modeled using tailored double-pleat ease ratios.',
  hipEaseFactorFromWaist: 1.24,
  thighRatioFromHip: 0.61,
} as const;

export const HEIGHT_BOUNDS = { min: 145, max: 210 } as const;
export const WEIGHT_BOUNDS = { min: 42, max: 145 } as const;

export function detectGarmentFittingType(product: Product): FittingGarmentType | null {
  const name = product.name.toLowerCase();
  if (
    product.id === 'sparta-002' ||
    ((product.category === 'Bottomwear' || /flare|pant|trouser/.test(name)) &&
      !/short/.test(name))
  ) {
    return 'pant';
  }
  if (
    product.id === 'sparta-001' ||
    product.category === 'Upperwear' ||
    /knit|sweater|polo|shirt/.test(name)
  ) {
    return 'sweater';
  }
  return null;
}

/**
 * Returns authentic SPARTA garment yarn & Spartan Helmet embroidery crest colors matching product photography.
 */
export function resolveSweaterPalette(
  colorName: string | undefined,
  fallbackHex: string | undefined
): { yarnHex: string; crestHex: string; zipperHex: string } {
  const name = (colorName || '').trim().toLowerCase();
  if (name === 'black') {
    return { yarnHex: '#18181B', crestHex: '#D1222E', zipperHex: '#AEB3BA' };
  }
  if (name.includes('navy')) {
    return { yarnHex: '#1A2338', crestHex: '#F4F3EF', zipperHex: '#B6BBC2' };
  }
  if (name.includes('red') || name.includes('wine') || name.includes('burgundy')) {
    return { yarnHex: '#5F1925', crestHex: '#F4F3EF', zipperHex: '#B6BBC2' };
  }
  if (name === 'white' || name.includes('off white') || name.includes('ivory')) {
    // Real spartan-white.png garment is rich warm ivory cream wool-cotton with dark obsidian Spartan crest
    return { yarnHex: '#EFECE4', crestHex: '#18181B', zipperHex: '#9EA4AC' };
  }
  return {
    yarnHex: fallbackHex || '#EFECE4',
    crestHex: '#18181B',
    zipperHex: '#AEB3BA',
  };
}

export function clampMeasurements(
  heightCm: number,
  weightKg: number
): { heightCm: number; weightKg: number } {
  const safeH = Number.isFinite(heightCm)
    ? Math.min(HEIGHT_BOUNDS.max, Math.max(HEIGHT_BOUNDS.min, heightCm))
    : 176;
  const safeW = Number.isFinite(weightKg)
    ? Math.min(WEIGHT_BOUNDS.max, Math.max(WEIGHT_BOUNDS.min, weightKg))
    : 72;
  return { heightCm: safeH, weightKg: safeW };
}

/**
 * Generates an anatomically decoupled approximate male body profile from height, weight, and build preset.
 */
export function estimateBodyProfile(
  heightCmInput: number,
  weightKgInput: number,
  bodyBuild: BodyBuildType = 'regular'
): BodyProfile {
  const { heightCm, weightKg } = clampMeasurements(heightCmInput, weightKgInput);
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  // Build modifiers shift shoulder-to-waist V-taper realistically without breaking average BMI
  const buildDeltas: Record<
    BodyBuildType,
    { chest: number; waist: number; hip: number; shoulder: number; arm: number; thigh: number }
  > = {
    lean: { chest: -1.1, waist: -1.2, hip: -0.9, shoulder: -0.35, arm: -0.06, thigh: -0.05 },
    regular: { chest: 0, waist: 0, hip: 0, shoulder: 0, arm: 0, thigh: 0 },
    athletic: { chest: 1.5, waist: -0.7, hip: 0.4, shoulder: 0.75, arm: 0.08, thigh: 0.06 },
    broad: { chest: 2.1, waist: 1.6, hip: 1.4, shoulder: 0.85, arm: 0.11, thigh: 0.09 },
  };
  const bd = buildDeltas[bodyBuild];

  const chestInches =
    23.8 + 0.145 * weightKg + 0.03 * heightCm + Math.max(0, bmi - 24) * 0.28 + bd.chest;
  const waistInches =
    16.5 + 0.165 * weightKg + 0.015 * heightCm + Math.max(0, bmi - 23.5) * 0.45 + bd.waist;
  const hipInches = 24.5 + 0.14 * weightKg + 0.024 * heightCm + bd.hip;
  const shoulderWidthInches = 13.8 + 0.028 * weightKg + 0.011 * heightCm + bd.shoulder;
  const inseamInches = heightCm * 0.179;
  const sleeveNeededInches = heightCm * 0.144;

  // Anatomically decoupled height scales (head remains close to constant human cranium proportions)
  const heightScale = heightCm / 176;
  const headScale = 1 + (heightScale - 1) * 0.28;
  const legLengthScale = 1 + (heightScale - 1) * 1.12;
  const torsoHeightScale = 1 + (heightScale - 1) * 0.96;
  const armLengthScale = 1 + (heightScale - 1) * 1.04;

  const chestWidthFactor = chestInches / 39.5;
  const chestDepthFactor =
    0.88 + (bmi / 23.2) * 0.12 + (chestWidthFactor - 1) * 0.46;
  const waistWidthFactor = waistInches / 31.8;
  const waistDepthFactor =
    0.86 + (bmi / 23.2) * 0.14 + (waistWidthFactor - 1) * 0.65;
  const hipWidthFactor = hipInches / 38.8;
  const thighFactor =
    0.86 + (weightKg / 72) * 0.14 + (hipWidthFactor - 1) * 0.35 + bd.thigh;
  const calfFactor = 0.89 + (weightKg / 72) * 0.11 + bd.thigh * 0.45;
  const shoulderSpanFactor = shoulderWidthInches / 17.6;
  const armGirthFactor = 0.87 + (bmi / 23.2) * 0.13 + bd.arm;

  return {
    heightCm,
    weightKg,
    bodyBuild,
    bmi: Number(bmi.toFixed(1)),
    chestInches: Number(chestInches.toFixed(1)),
    waistInches: Number(waistInches.toFixed(1)),
    hipInches: Number(hipInches.toFixed(1)),
    shoulderWidthInches: Number(shoulderWidthInches.toFixed(1)),
    inseamInches: Number(inseamInches.toFixed(1)),
    sleeveNeededInches: Number(sleeveNeededInches.toFixed(1)),
    heightScale,
    headScale,
    torsoHeightScale,
    legLengthScale,
    armLengthScale,
    chestWidthFactor,
    chestDepthFactor,
    waistWidthFactor,
    waistDepthFactor,
    hipWidthFactor,
    thighFactor,
    calfFactor,
    shoulderSpanFactor,
    armGirthFactor,
  };
}

export interface Garment3DFitDimensions {
  size: string;
  fitLabel: FitLabel;
  fitScore: number;
  /** Sweater garment ease & pattern scalars */
  shoulderWidthScale: number;
  chestWidthScale: number;
  waistWidthScale: number;
  torsoLengthScale: number;
  sleeveLengthScale: number;
  chestEaseInches: number;
  /** Pant garment ease & pattern scalars */
  pantWaistScale: number;
  pantHipScale: number;
  pantThighScale: number;
  pantLegOpeningScale: number;
  pantLengthScale: number;
  waistEaseInches: number;
  zoneFeedback: Array<{
    zone: string;
    status: 'Tight' | 'Ideal' | 'Relaxed' | 'Loose' | 'Short' | 'Long';
    detail: string;
  }>;
  chartMetrics: Array<{ label: string; value: string; estimated?: boolean }>;
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

function sizeRank(size: string): number {
  const idx = SIZE_ORDER.indexOf(size.trim().toUpperCase());
  return idx >= 0 ? idx : 2;
}

export function resolveSweaterChartMetrics(size: string): SweaterChartEntry {
  const key = size.trim().toUpperCase();
  if (SPARTA_SWEATER_SIZE_CHART[key]) return SPARTA_SWEATER_SIZE_CHART[key];
  const r = sizeRank(key);
  const delta = r - 2;
  return {
    size: key,
    chestMinIn: 40 + delta * 2,
    chestMaxIn: 42 + delta * 2,
    waistMinIn: 31 + delta * 2,
    waistMaxIn: 32 + delta * 2,
    lengthIn: 27.5 + delta * 1.0,
    source: 'product-size-chart',
  };
}

export function resolvePantChartMetrics(size: string): PantChartEntry {
  const key = size.trim().toUpperCase();
  if (SPARTA_FORMAL_PANT_SIZE_CHART[key]) return SPARTA_FORMAL_PANT_SIZE_CHART[key];
  if (key === 'S') {
    return { size: 'S', waistIn: 28, legOpeningIn: 18.5, lengthIn: 39.5, source: 'product-size-chart' };
  }
  const r = sizeRank(key);
  const delta = r - 2;
  return {
    size: key,
    waistIn: 30 + delta * 2,
    legOpeningIn: key === 'M' ? 19 : 20,
    lengthIn: 40 + (r >= 6 ? 1 : 0),
    source: 'product-size-chart',
  };
}

export function evaluateSweaterFit(
  size: string,
  body: BodyProfile
): Garment3DFitDimensions {
  const entry = resolveSweaterChartMetrics(size);
  const garmentChestMid = (entry.chestMinIn + entry.chestMaxIn) / 2;
  const garmentWaistMid = (entry.waistMinIn + entry.waistMaxIn) / 2;

  const chestEase = garmentChestMid - body.chestInches;
  const waistEase = garmentWaistMid - body.waistInches;
  const idealTorsoIn = (body.heightCm * 0.398) / 2.54;
  const lengthDelta = entry.lengthIn - idealTorsoIn;

  let fitLabel: FitLabel = 'Regular Fit';
  if (chestEase < 0.4) fitLabel = 'Too Small';
  else if (chestEase < 1.8) fitLabel = 'Slim Fit';
  else if (chestEase < 3.6) fitLabel = 'Regular Fit';
  else if (chestEase < 5.5) fitLabel = 'Relaxed Fit';
  else fitLabel = 'Oversized Fit';

  const chestWidthScale = garmentChestMid / 41.0;
  const waistWidthScale = garmentWaistMid / 31.5;
  const torsoLengthScale = entry.lengthIn / 27.5;
  const shoulderWidthScale = chestWidthScale;
  const sleeveLengthScale = torsoLengthScale;

  const chestStatus =
    chestEase < 0.4
      ? 'Tight'
      : chestEase < 3.8
      ? 'Ideal'
      : chestEase < 5.5
      ? 'Relaxed'
      : 'Loose';

  const lengthStatus =
    lengthDelta < -1.1 ? 'Short' : lengthDelta > 1.4 ? 'Long' : 'Ideal';

  return {
    size,
    fitLabel,
    fitScore: chestEase - 2.4,
    shoulderWidthScale,
    chestWidthScale,
    waistWidthScale,
    torsoLengthScale,
    sleeveLengthScale,
    chestEaseInches: Number(chestEase.toFixed(1)),
    pantWaistScale: 1,
    pantHipScale: 1,
    pantThighScale: 1,
    pantLegOpeningScale: 1,
    pantLengthScale: 1,
    waistEaseInches: 0,
    zoneFeedback: [
      {
        zone: 'Chest',
        status: chestStatus,
        detail: `${entry.chestMinIn}–${entry.chestMaxIn}" vs ~${body.chestInches}" body (${
          chestEase >= 0 ? `+${chestEase.toFixed(1)}"` : `${chestEase.toFixed(1)}"`
        } ease)`,
      },
      {
        zone: 'Shoulder & Sleeve (Est.)',
        status: chestStatus === 'Tight' ? 'Tight' : lengthStatus === 'Short' ? 'Short' : 'Ideal',
        detail:
          chestEase < 0.6
            ? 'Shoulder seam pulls inward; shorter sleeve reach'
            : chestEase > 4.2
            ? 'Drop-shoulder seam with fuller sleeve drape'
            : 'Aligned shoulder seam and wrist cuff finish',
      },
      {
        zone: 'Torso Length',
        status: lengthStatus,
        detail: `${entry.lengthIn}" knit length (${
          lengthDelta < -1.0
            ? 'Sits high above beltline'
            : lengthDelta > 1.2
            ? 'Extended hip coverage'
            : 'Clean mid-hip finish'
        })`,
      },
      {
        zone: 'Waist Opening',
        status: waistEase < -0.5 ? 'Tight' : waistEase > 3.0 ? 'Relaxed' : 'Ideal',
        detail: `${entry.waistMinIn}–${entry.waistMaxIn}" ribbed waistband sweep`,
      },
    ],
    chartMetrics: [
      { label: 'Chest', value: `${entry.chestMinIn}–${entry.chestMaxIn}"` },
      { label: 'Waist', value: `${entry.waistMinIn}–${entry.waistMaxIn}"` },
      { label: 'Length', value: `${entry.lengthIn}"` },
      {
        label: 'Shoulder (Est.)',
        value: `${(garmentChestMid * SWEATER_MISSING_MEASUREMENT_CONFIG.shoulderToChestRatio).toFixed(1)}"`,
        estimated: true,
      },
    ],
  };
}

export function evaluatePantFit(
  size: string,
  body: BodyProfile
): Garment3DFitDimensions {
  const entry = resolvePantChartMetrics(size);

  const waistEase = entry.waistIn - body.waistInches;
  const estGarmentHip = entry.waistIn * PANT_MISSING_MEASUREMENT_CONFIG.hipEaseFactorFromWaist;
  const hipEase = estGarmentHip - body.hipInches;

  const idealOutseamIn = (body.heightCm * 0.581) / 2.54;
  const lengthDelta = entry.lengthIn - idealOutseamIn;

  let fitLabel: FitLabel = 'Regular Fit';
  if (waistEase < -0.6) fitLabel = 'Too Small';
  else if (waistEase < 0.7) fitLabel = 'Slim Fit';
  else if (waistEase < 2.1) fitLabel = 'Regular Fit';
  else if (waistEase < 3.6) fitLabel = 'Relaxed Fit';
  else fitLabel = 'Oversized Fit';

  const pantWaistScale = entry.waistIn / 32.0;
  const pantHipScale = estGarmentHip / (32.0 * PANT_MISSING_MEASUREMENT_CONFIG.hipEaseFactorFromWaist);
  const pantThighScale = pantHipScale;
  const pantLegOpeningScale = entry.legOpeningIn / 20.0;
  const pantLengthScale = entry.lengthIn / 40.0;

  const waistStatus =
    waistEase < -0.6 ? 'Tight' : waistEase < 2.2 ? 'Ideal' : waistEase < 3.6 ? 'Relaxed' : 'Loose';
  const lengthStatus =
    lengthDelta < -1.1 ? 'Short' : lengthDelta > 1.3 ? 'Long' : 'Ideal';

  return {
    size,
    fitLabel,
    fitScore: waistEase - 0.9,
    shoulderWidthScale: 1,
    chestWidthScale: 1,
    waistWidthScale: 1,
    torsoLengthScale: 1,
    sleeveLengthScale: 1,
    chestEaseInches: 0,
    pantWaistScale,
    pantHipScale,
    pantThighScale,
    pantLegOpeningScale,
    pantLengthScale,
    waistEaseInches: Number(waistEase.toFixed(1)),
    zoneFeedback: [
      {
        zone: 'Waistband',
        status: waistStatus,
        detail: `${entry.waistIn}" tailored waist vs ~${body.waistInches}" body (${
          waistEase >= 0 ? `+${waistEase.toFixed(1)}"` : `${waistEase.toFixed(1)}"`
        })`,
      },
      {
        zone: 'Hip & Thigh (Est.)',
        status: hipEase < 0.8 ? 'Tight' : hipEase > 4.2 ? 'Relaxed' : 'Ideal',
        detail:
          hipEase < 0.8
            ? 'Front pleats pull open slightly at upper thigh'
            : hipEase > 4.0
            ? 'Generous double-pleat volume through hip'
            : 'Double front pleats drape cleanly straight down',
      },
      {
        zone: 'Leg Opening',
        status: 'Ideal',
        detail: `${entry.legOpeningIn}" architectural hem sweep`,
      },
      {
        zone: 'Inseam & Length',
        status: lengthStatus,
        detail: `${entry.lengthIn}" outseam (${
          lengthDelta < -1.0
            ? 'Slightly cropped above shoe collar'
            : lengthDelta > 1.2
            ? 'Full tailored break at heel'
            : 'Clean single break over court sneaker'
        })`,
      },
    ],
    chartMetrics: [
      { label: 'Waist', value: `${entry.waistIn}"` },
      { label: 'Leg Opening', value: `${entry.legOpeningIn}"` },
      { label: 'Length', value: `${entry.lengthIn}"` },
      {
        label: 'Hip (Est.)',
        value: `${estGarmentHip.toFixed(1)}"`,
        estimated: true,
      },
    ],
  };
}

export interface SizeRecommendationResult {
  recommendedSize: string | null;
  availableSizes: string[];
  fitBySize: Record<string, Garment3DFitDimensions>;
  confidenceNote: string;
  explanation: string;
  disclaimer: string;
  isApproximate: boolean;
}

export function recommendGarmentSize(
  product: Product,
  garmentType: FittingGarmentType,
  measurements: CustomerMeasurements
): SizeRecommendationResult {
  const body = estimateBodyProfile(
    measurements.heightCm,
    measurements.weightKg,
    measurements.bodyBuild || 'regular'
  );

  const outOfStock = new Set((product.outOfStockSizes || []).map((s) => s.trim()));
  const allProductSizes = product.sizes || [];
  const availableSizes = allProductSizes.filter((s) => !outOfStock.has(s));

  const fitBySize: Record<string, Garment3DFitDimensions> = {};
  for (const s of allProductSizes) {
    fitBySize[s] =
      garmentType === 'sweater' ? evaluateSweaterFit(s, body) : evaluatePantFit(s, body);
  }

  const prefOffset =
    measurements.fitPreference === 'slim'
      ? -1.0
      : measurements.fitPreference === 'relaxed'
      ? 1.4
      : 0;

  let recommendedSize: string | null = null;
  let bestPenalty = Infinity;

  for (const s of availableSizes) {
    const evalRes = fitBySize[s];
    const diff = evalRes.fitScore - prefOffset;
    const penalty = diff < 0 ? Math.abs(diff) * 1.45 : Math.abs(diff);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      recommendedSize = s;
    }
  }

  const missingChartOverlap =
    recommendedSize !== null &&
    ((garmentType === 'sweater' && !SPARTA_SWEATER_SIZE_CHART[recommendedSize.toUpperCase()]) ||
      (garmentType === 'pant' && !SPARTA_FORMAL_PANT_SIZE_CHART[recommendedSize.toUpperCase()]));

  const explanation =
    recommendedSize === null
      ? 'All listed sizes for this item are currently out of stock.'
      : 'Recommended based on your height, weight and the available product measurements.';

  const confidenceNote =
    missingChartOverlap ||
    (garmentType === 'sweater' && !SWEATER_MISSING_MEASUREMENT_CONFIG.hasMeasuredSleeveLength) ||
    (garmentType === 'pant' && !PANT_MISSING_MEASUREMENT_CONFIG.hasMeasuredHipWidth)
      ? 'Secondary dimensions not printed on the chart (such as sleeve length or hip block) are estimated proportionally.'
      : 'Matched directly against the verified product size chart.';

  const disclaimer =
    'Height, weight, and build preset provide an approximate proportion guide and do not replace individual body tape measurements.';

  return {
    recommendedSize,
    availableSizes,
    fitBySize,
    confidenceNote,
    explanation,
    disclaimer,
    isApproximate: true,
  };
}
