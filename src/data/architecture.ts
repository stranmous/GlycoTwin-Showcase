/**
 * Product capabilities and system architecture data.
 * Written in clear, plain language focused on user benefits and clean engineering structure.
 */

export interface BackendModule {
  code: string;
  name: string;
  group: 'Data & vision' | 'Modeling & simulation' | 'Coach & voice';
  summary: string;
  responsibilities: string[];
  keyFiles: string;
}

export interface ScannerFlowItem {
  id: 'cooked_meal' | 'packaged_barcode' | 'nutrition_label' | 'guard_reject';
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
  benefits: string[];
  phonePreset: 'scan-daal' | 'scan-barcode' | 'scan-chai';
}

export interface VoiceBenefitItem {
  title: string;
  detail: string;
}

export const CODEBASE_SCALE = [
  {
    value: '116',
    label: 'Backend Python modules',
    detail: 'Typed FastAPI services across 8 core modules, database migrations, and forecasting engines.',
  },
  {
    value: '94',
    label: 'Mobile TypeScript files',
    detail: 'Cross platform Expo and React Native app with camera flows, charts, voice, and Urdu layout.',
  },
  {
    value: '74',
    label: 'Automated test suites',
    detail: 'Backend pytest suites, mobile tests, and contract checks keeping API and client in sync.',
  },
  {
    value: '8',
    label: 'Modular backend services',
    detail: 'Clean separation between sensor logs, calibration, forecasting, scanning, and coaching.',
  },
] as const;

export const SCANNER_FLOWS: ScannerFlowItem[] = [
  {
    id: 'cooked_meal',
    label: 'Home cooked plates and chai',
    shortLabel: 'Home meals',
    headline: 'Built for everyday Pakistani kitchens',
    summary:
      'Snap a photo of biryani, daal and roti, or karahi to get a short list of likely dishes. Confirm the dish, adjust the portion, and customize chai sweetness using sugar spoons or weighed gur.',
    benefits: [
      'Covers 36 local dishes anchored to national food tables instead of generic Western recipes.',
      'Separates the milk base in doodh patti chai from added sugar spoons or weighed gur.',
      'Lets you quickly add missed sides like raita, extra roti, or kachumber salad before saving.',
    ],
    phonePreset: 'scan-chai',
  },
  {
    id: 'packaged_barcode',
    label: 'Pakistani barcodes',
    shortLabel: 'Barcodes',
    headline: 'Instant lookup for local snacks and drinks',
    summary:
      'Scan barcodes on everyday packaged items found in Pakistani stores. GlycoTwin checks your saved items first, then a built in catalog of 55 local products, and finally Open Food Facts without sending personal information.',
    benefits: [
      'Works offline for popular local biscuits, nimko, drinks, and dairy packs.',
      'Keeps unprinted fields like sugar or fiber honestly blank instead of assuming zero.',
      'Lets you slide the exact grams or milliliters consumed rather than forcing full pack entries.',
    ],
    phonePreset: 'scan-barcode',
  },
  {
    id: 'nutrition_label',
    label: 'Nutrition label photos',
    shortLabel: 'Labels',
    headline: 'Snap the back of any unfamiliar pack',
    summary:
      'When a local snack is not in any barcode database, photograph its nutrition table directly. GlycoTwin reads the values, verifies that calories and macros add up cleanly, and saves it to your personal library.',
    benefits: [
      'Automatically catches impossible readings such as sugar exceeding total carbohydrates.',
      'Flags blurry or unreadable values clearly so you can review before logging.',
      'Remembers confirmed items privately so scanning the same pack again takes one tap.',
    ],
    phonePreset: 'scan-barcode',
  },
  {
    id: 'guard_reject',
    label: 'Honest photo checks',
    shortLabel: 'Safety check',
    headline: 'No fake calorie guesses on unclear photos',
    summary:
      'If a photo only shows the front logo of a wrapper or is not food at all, GlycoTwin does not invent numbers. It asks you to flip the packet for the barcode or enter a weighed amount directly.',
    benefits: [
      'Redirects front of pack photos straight to the barcode or nutrition label scanner.',
      'Rejects non food images clearly rather than forcing a random dish match.',
      'Always keeps weighed manual entry one tap away when you already know the grams.',
    ],
    phonePreset: 'scan-daal',
  },
];

export const VOICE_BENEFITS: VoiceBenefitItem[] = [
  {
    title: 'Natural mixed speech',
    detail: 'Ask meal questions the way you naturally talk, mixing English and Pakistani Urdu in the same sentence.',
  },
  {
    title: 'Clean Urdu script',
    detail: 'Spoken Urdu is transcribed in proper Urdu script rather than broken transliteration or Devanagari characters.',
  },
  {
    title: 'Consistent safety checks',
    detail: 'Voice questions follow the exact same medical boundaries as text chat, never recommending insulin doses.',
  },
  {
    title: 'Full right to left interface',
    detail: 'Switch the entire app to Urdu with properly mirrored navigation, glucose summaries, and spoken replies.',
  },
];

export const BACKEND_MODULES: BackendModule[] = [
  {
    code: 'M1',
    name: 'Ingestion',
    group: 'Data & vision',
    summary: 'Validates glucose readings (20 to 600 mg/dL) and meal logs, normalizes UTC timestamps, and keeps raw observations clean.',
    responsibilities: [
      'Validates manual and imported CGM records with explicit missingness checks',
      'Keeps observed sensor points strictly separated from modeled projections',
      'Enforces per account ownership on every read and write',
    ],
    keyFiles: 'm1_ingestion/router.py · service.py',
  },
  {
    code: 'M2',
    name: 'Calibration',
    group: 'Modeling & simulation',
    summary: 'Estimates personal glucose response parameters from documented baseline defaults or prior logged meal windows.',
    responsibilities: [
      'Labels cold start baseline parameters clearly until enough meals are logged',
      'Fits personal absorption and sensitivity pairs once 3 or more valid windows exist',
      'Stores timestamped calibration snapshots with clear provenance',
    ],
    keyFiles: 'm2_calibration/phenotype.py · parameter_fit.py',
  },
  {
    code: 'M3',
    name: 'Predictive Core',
    group: 'Modeling & simulation',
    summary: 'Runs the coupled glucose and insulin ODE model alongside optional personalized LightGBM forecasting.',
    responsibilities: [
      'Integrates the 2 hour physics curve in under 3 milliseconds using SciPy RK45',
      'Supports personalized tree forecasting using recent 48 hour glucose summaries',
      'Abstains cleanly when sensor data is missing instead of guessing',
    ],
    keyFiles: 'm3_predictive_core/service.py · twin_forecaster.py',
  },
  {
    code: 'M4',
    name: 'Authentication',
    group: 'Data & vision',
    summary: 'Manages user accounts, consent tracking, encrypted health fields, and private photo access.',
    responsibilities: [
      'Salted password hashing, signed JWT sessions, and versioned terms consent',
      'Encrypts stored glucose, meal, and profile fields at the database column level',
      'Revokes sessions and removes private records cleanly on account deletion',
    ],
    keyFiles: 'm4_auth/service.py · app/core/security.py',
  },
  {
    code: 'M5',
    name: 'Nutrition & Vision',
    group: 'Data & vision',
    summary: 'Handles cooked dish shortlists, chai sweetener math, local barcode lookups, and nutrition label OCR.',
    responsibilities: [
      'Routes photos between cooked plates, nutrition tables, and wrapper checks',
      'Resolves 36 Pakistani dishes and 55 bundled local barcodes with sanity checks',
      'Preserves blank fields honestly when a label omits sugar or fiber',
    ],
    keyFiles: 'm5_nutrition/scene_router.py · packaged_service.py · chai.py',
  },
  {
    code: 'M6',
    name: 'What If Simulation',
    group: 'Modeling & simulation',
    summary: 'Compares a baseline meal curve against practical alternatives like portion cuts, meal swaps, or a walk.',
    responsibilities: [
      'Models portion changes, carb edits, dish swaps, split meals, and walks',
      'Guarantees identical baseline and comparison inputs always produce zero delta',
      'Caches repeated scenario requests with Redis for fast slider interaction',
    ],
    keyFiles: 'm6_simulation/service.py · router.py',
  },
  {
    code: 'M7',
    name: 'Observed Insights',
    group: 'Modeling & simulation',
    summary: 'Summarizes recorded glucose history over Today, 7 days, and 30 days separately from any simulated curves.',
    responsibilities: [
      'Computes time weighted Time in Range (70 to 180 mg/dL) and sensor coverage',
      'Distinguishes continuous CGM intervals from discrete manual readings',
      'Requires at least 14 days of coverage before showing GMI estimates',
    ],
    keyFiles: 'm7_insights/service.py · router.py',
  },
  {
    code: 'M8',
    name: 'Coach & Voice',
    group: 'Coach & voice',
    summary: 'Provides grounded educational answers in English, Urdu, and Roman Urdu with strict medical guardrails.',
    responsibilities: [
      'Intercepts urgent symptoms and refuses diagnosis or insulin dosing before retrieval',
      'Combines fast multilingual search with direct What If comparison tools',
      'Supports spoken English and Pakistani Urdu turns with neural audio playback',
    ],
    keyFiles: 'm8_coach/safety_guard.py · voice.py · scenario_tools.py',
  },
];

export const TECH_STACK_GROUPS: { category: string; items: string[] }[] = [
  {
    category: 'Backend & Modeling',
    items: ['Python 3.11', 'FastAPI', 'Pydantic v2', 'SciPy RK45', 'LightGBM', 'SQLAlchemy Async', 'Alembic'],
  },
  {
    category: 'Vision, Search & Voice',
    items: ['CLIP', 'Gemini OCR & STT', 'Azure Neural TTS', 'Sentence BERT', 'BM25 + TF IDF', 'PyTorch'],
  },
  {
    category: 'Mobile App',
    items: ['Expo SDK 51', 'React Native 0.74', 'TypeScript', 'Native Audio Bridge', 'React Query', 'Zustand', 'Urdu RTL'],
  },
  {
    category: 'Data & Infrastructure',
    items: ['PostgreSQL 16', 'Redis 7', 'Docker Compose', 'Caddy HTTPS', 'Fernet Encryption', 'GitHub Actions', 'Azure'],
  },
];
