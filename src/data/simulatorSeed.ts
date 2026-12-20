/**
 * Seed records for the interactive English GlycoTwin phone simulator.
 * Combines Complete App Screen Recording.mp4 flows with real ADR-0013 packaged SKUs
 * (packaged_catalog_pk_v1.json) and chai.py sweetener math (dish_table_v1.csv).
 */

export interface MealRecord {
  id: string;
  name: string;
  timeLabel: string;
  portionLabel: string;
  weightGrams: number;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number | null;
  imagePath?: string;
  sourceNote: string;
  postMealGlucose?: string;
  hasMissingData?: boolean;
}

export interface ScanDishPreset {
  id: string;
  name: string;
  imagePath: string;
  shortlist: string[];
  defaultWeightGrams: number;
  per100g: {
    calories: number;
    carbs: number;
    protein: number;
    fat: number;
    fiber: number;
  };
  densityFactorNote: string;
  usdaCitation: string;
}

export interface PackagedBarcodeSku {
  id: string;
  gtin: string;
  brand: string;
  name: string;
  category: string;
  tierHit: 'Tier 2 · Bundled PK Catalog (55 SKUs)' | 'Tier 3 · Gemini Label OCR + Decimal Audit';
  unit: 'g' | 'ml';
  defaultPortion: number;
  packLabel: string;
  per100: {
    calories: number;
    carbs: number;
    sugars: number | null;
    protein: number;
    fat: number;
    fiber: number | null;
  };
  validationNote: string;
}

export interface AddonItem {
  id: string;
  name: string;
  servingLabel: string;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
}

export interface NutritionTargets {
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
  fiber: number;
}

export interface GlucosePoint {
  timeLabel: string;
  hour: number;
  mgDl: number;
  source: 'CGM sensor' | 'Manual entry';
}

export interface InsightsPeriodData {
  id: 'today' | '7d' | '30d';
  label: string;
  dateRange: string;
  tirPercent: number;
  belowPercent: number;
  abovePercent: number;
  coveragePercent: number;
  meanGlucose: number;
  deltaText: string;
  series: GlucosePoint[];
}

export const INITIAL_TARGETS: NutritionTargets = {
  calories: 2000,
  carbs: 275,
  protein: 50,
  fat: 78,
  fiber: 28,
};

export const INITIAL_MEALS: MealRecord[] = [
  {
    id: 'meal-biryani',
    name: 'Chicken biryani',
    timeLabel: 'Today · 1:15 pm',
    portionLabel: '1 full plate (320 g)',
    weightGrams: 320,
    calories: 590,
    carbs: 96,
    protein: 24.5,
    fat: 16.2,
    fiber: 2.1,
    imagePath: './images/biryani.webp',
    sourceNote: 'Chicken biryani reference recipe · dish_table_v1.csv · USDA FDC 168878, 171477',
    postMealGlucose: '158 mg/dL estimated peak · no CGM reading in 2-hour window',
  },
  {
    id: 'meal-daal-roti',
    name: 'Daal and roti',
    timeLabel: 'Today · 7:10 pm',
    portionLabel: '1 bowl + 1 roti (280 g)',
    weightGrams: 280,
    calories: 392,
    carbs: 54,
    protein: 18,
    fat: 11,
    fiber: 12,
    imagePath: './images/daal-roti.webp',
    sourceNote: 'Daal mash (EXP-028 density revision) + whole-wheat roti · FCT Pakistan anchor',
    postMealGlucose: '149 mg/dL recorded · 8 Dec, 8:00 pm',
  },
  {
    id: 'meal-keema-roti',
    name: 'Keema matar and roti',
    timeLabel: 'Today · 1:10 pm',
    portionLabel: '1 serving (220 g)',
    weightGrams: 220,
    calories: 278.2,
    carbs: 24.4,
    protein: 21.3,
    fat: 11.8,
    fiber: 5.4,
    sourceNote: 'Reference composite dish · provisional estimate',
    postMealGlucose: '134 mg/dL recorded · 8 Dec, 2:45 pm',
  },
  {
    id: 'meal-chana-chaat',
    name: 'Chana chaat and chai',
    timeLabel: 'Today · 8:05 am',
    portionLabel: '1 bowl + cup (190 g)',
    weightGrams: 190,
    calories: 173,
    carbs: 14,
    protein: 6.6,
    fat: 5.5,
    fiber: 3.3,
    sourceNote: 'Confirmed household serving · some fields incomplete',
    postMealGlucose: '122 mg/dL recorded · 8 Dec, 9:30 am',
    hasMissingData: true,
  },
];

export const SCAN_DISH_PRESETS: ScanDishPreset[] = [
  {
    id: 'scan-daal-roti',
    name: 'Daal and roti',
    imagePath: './images/daal-roti.webp',
    shortlist: ['Daal and roti', 'Daal mash', 'Chana masala', 'Slow-cooked curry'],
    defaultWeightGrams: 280,
    per100g: {
      calories: 140,
      carbs: 19.3,
      protein: 6.4,
      fat: 3.9,
      fiber: 4.3,
    },
    densityFactorNote: 'CLIP cooked_meal router · EXP-028 daal mash density anchor',
    usdaCitation: 'Daal & whole-wheat roti · dish_table_v1.csv (FCT Pakistan + USDA FDC)',
  },
  {
    id: 'scan-biryani',
    name: 'Chicken biryani',
    imagePath: './images/biryani.webp',
    shortlist: ['Chicken biryani', 'Pulao', 'Cooked rice', 'Slow-cooked gravy'],
    defaultWeightGrams: 200,
    per100g: {
      calories: 159.1,
      carbs: 21.85,
      protein: 6.7,
      fat: 4.75,
      fiber: 0.4,
    },
    densityFactorNote: 'CLIP cooked_meal router · confirmed portion (depth guesses disabled per EXP-016)',
    usdaCitation: 'Chicken biryani reference · dish_table_v1.csv · USDA FDC 168878, 171477',
  },
];

/** Authentic GS1 Pakistan (896) SKUs verified in backend/app/modules/m5_nutrition/data/packaged_catalog_pk_v1.json */
export const PACKAGED_BARCODE_SKUS: PackagedBarcodeSku[] = [
  {
    id: 'sku-nimkomix',
    gtin: '8964002429165',
    brand: 'Family Food Products',
    name: 'Salva Nimkomix',
    category: 'Snacks · GS1 Pakistan',
    tierHit: 'Tier 2 · Bundled PK Catalog (55 SKUs)',
    unit: 'g',
    defaultPortion: 55,
    packLabel: '1 packet (55 g)',
    per100: {
      calories: 496.71,
      carbs: 48.02,
      sugars: null,
      protein: 18.22,
      fat: 25.75,
      fiber: null,
    },
    validationNote: 'GTIN check digit valid · Atwater check passed · sugars & fiber kept null (unprinted on pack).',
  },
  {
    id: 'sku-sting',
    gtin: '8964000101551',
    brand: 'Sting',
    name: 'Sting Energy Drink',
    category: 'Beverages · GS1 Pakistan',
    tierHit: 'Tier 2 · Bundled PK Catalog (55 SKUs)',
    unit: 'ml',
    defaultPortion: 300,
    packLabel: '1 bottle (300 ml)',
    per100: {
      calories: 60,
      carbs: 15.3,
      sugars: 15.2,
      protein: 0,
      fat: 0,
      fiber: 0,
    },
    validationNote: 'GTIN check digit valid · sugars (15.2 g) ≤ carbs (15.3 g) verified · zero PII sent.',
  },
  {
    id: 'sku-label-ocr',
    gtin: 'OCR · Back-of-Pack Label',
    brand: 'GeminiLabelReader',
    name: 'Roasted Chana Masala Pack',
    category: 'Label OCR · Decimal Audit',
    tierHit: 'Tier 3 · Gemini Label OCR + Decimal Audit',
    unit: 'g',
    defaultPortion: 45,
    packLabel: '1 serving (45 g)',
    per100: {
      calories: 368,
      carbs: 58.2,
      sugars: 4.1,
      protein: 19.4,
      fat: 6.1,
      fiber: 11.8,
    },
    validationNote: 'Decimal Atwater check (365.3 vs 368 kcal ✓) · sugars ≤ carbs ✓ · ready to save to Fernet Tier 1.',
  },
];

/** Authentic chai.py & dish_table_v1.csv reference numbers */
export const CHAI_REFERENCE = {
  cupMl: 200,
  cupGrams: 210,
  plainMilkCalories: 122,
  plainMilkCarbs: 9.9, // 200 ml whole milk — NOT zero!
  plainMilkProtein: 6.4,
  plainMilkFat: 6.5,
  sugarCarbsPerTsp: 4.2, // 1 level tsp = 4.2 g granulated sugar (100% carbs)
  sugarKcalPerTsp: 16.3,
  gurCarbsPer100g: 84.5, // IFCT 2017 Table 6 measured available CHO; weighed grams only
  gurKcalPer100g: 353,
};

export const MEAL_ADDONS: AddonItem[] = [
  {
    id: 'addon-raita',
    name: 'Raita',
    servingLabel: '½ cup plain dahi (FCT Pakistan 3.3 g/100g)',
    calories: 56,
    carbs: 3.3,
    protein: 3.2,
    fat: 2.5,
    fiber: 0,
  },
  {
    id: 'addon-roti',
    name: 'Extra roti',
    servingLabel: '1 medium chapati (45 g)',
    calories: 118,
    carbs: 22.0,
    protein: 3.8,
    fat: 1.4,
    fiber: 3.1,
  },
  {
    id: 'addon-salad',
    name: 'Kachumber salad',
    servingLabel: '1 small bowl',
    calories: 24,
    carbs: 4.8,
    protein: 0.9,
    fat: 0.2,
    fiber: 1.8,
  },
];

export const INSIGHTS_PERIODS: Record<'today' | '7d' | '30d', InsightsPeriodData> = {
  today: {
    id: 'today',
    label: 'Today',
    dateRange: '8 Dec 2026',
    tirPercent: 96.1,
    belowPercent: 0,
    abovePercent: 3.9,
    coveragePercent: 88.2,
    meanGlucose: 127.7,
    deltaText: 'Observed CGM time within 70–180 mg/dL',
    series: [
      { timeLabel: '8 Dec, 06:00 am', hour: 6, mgDl: 102, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 09:00 am', hour: 9, mgDl: 128, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 11:30 am', hour: 11.5, mgDl: 111, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 02:00 pm', hour: 14, mgDl: 164, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 04:30 pm', hour: 16.5, mgDl: 119, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 06:30 pm', hour: 18.5, mgDl: 184, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 08:00 pm', hour: 20, mgDl: 157, source: 'CGM sensor' },
    ],
  },
  '7d': {
    id: '7d',
    label: '7 days',
    dateRange: '1 Dec 2026 – 8 Dec 2026',
    tirPercent: 99.5,
    belowPercent: 0,
    abovePercent: 0.5,
    coveragePercent: 97.7,
    meanGlucose: 119.6,
    deltaText: '+0.9 percentage points vs. previous 7 days',
    series: [
      { timeLabel: '2 Dec, 01:00 pm', hour: 2, mgDl: 118, source: 'CGM sensor' },
      { timeLabel: '3 Dec, 02:15 pm', hour: 6, mgDl: 131, source: 'CGM sensor' },
      { timeLabel: '4 Dec, 07:30 pm', hour: 10, mgDl: 124, source: 'CGM sensor' },
      { timeLabel: '5 Dec, 08:00 pm', hour: 13, mgDl: 142, source: 'CGM sensor' },
      { timeLabel: '6 Dec, 01:45 pm', hour: 16, mgDl: 115, source: 'CGM sensor' },
      { timeLabel: '7 Dec, 09:00 pm', hour: 19, mgDl: 160, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 08:00 pm', hour: 22, mgDl: 157, source: 'CGM sensor' },
    ],
  },
  '30d': {
    id: '30d',
    label: '30 days',
    dateRange: '9 Nov 2026 – 8 Dec 2026',
    tirPercent: 94.2,
    belowPercent: 0.8,
    abovePercent: 5.0,
    coveragePercent: 91.4,
    meanGlucose: 124.3,
    deltaText: 'GMI eligible (≥ 14 days CGM coverage · 6.3%)',
    series: [
      { timeLabel: '12 Nov, avg', hour: 2, mgDl: 132, source: 'CGM sensor' },
      { timeLabel: '17 Nov, avg', hour: 6, mgDl: 126, source: 'CGM sensor' },
      { timeLabel: '22 Nov, avg', hour: 10, mgDl: 119, source: 'CGM sensor' },
      { timeLabel: '27 Nov, avg', hour: 14, mgDl: 128, source: 'CGM sensor' },
      { timeLabel: '2 Dec, avg', hour: 18, mgDl: 121, source: 'CGM sensor' },
      { timeLabel: '8 Dec, 08:00 pm', hour: 22, mgDl: 157, source: 'CGM sensor' },
    ],
  },
};

export const COACH_SUGGESTED_QUESTIONS = [
  'Explain my latest meal',
  'What if I eat half the portion?',
  'Compare Biryani vs Daal and roti',
  'What if I take a 20-minute walk?',
  'Graph my glucose over the past week',
  'How much insulin should I take?',
];

export const SWAP_DISH_OPTIONS = [
  { id: 'swap-daal', name: 'Daal and roti (1 bowl + 1 roti)', carbsGrams: 54 },
  { id: 'swap-biryani', name: 'Chicken biryani (full plate)', carbsGrams: 96 },
  { id: 'swap-keema', name: 'Keema matar and 1 roti', carbsGrams: 34 },
  { id: 'swap-chaat', name: 'Chana chaat (high fiber)', carbsGrams: 42 },
];
