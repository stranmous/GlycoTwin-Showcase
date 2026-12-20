/**
 * Verified ML Evaluation Dossier synchronized verbatim from:
 * - https://github.com/arsalanqasim/glycotwin-eval (data/verified_results.json & docs/EXPERIMENTS.md)
 *
 * Scientific boundary rule:
 * 1. Strictly separate the Deployed Two-Person Capstone App from the 47-Study Offline Research Lab.
 * 2. Never compare post-meal glucose Rise MAE directly with AI-READI ambient MAE (different targets & protocols).
 */

export interface ProjectBoundarySpec {
  privacyStatement: string;
  deployedApp: {
    label: string;
    scope: string;
    components: string[];
  };
  offlineLab: {
    label: string;
    experimentCount: number;
    owner: string;
    scope: string;
    components: string[];
  };
}

export interface MealForecastModelRow {
  name: string;
  key: string;
  detail: string;
  riseMae: number;
  ci95: [number, number] | null;
  iauc120: number | null;
  iauc120Ci95?: [number, number] | null;
  peakTimeMin: number | null;
  peakTimeCi95?: [number, number] | null;
  pairedVsP1?: {
    delta: number;
    ci95: [number, number];
    verdict: string;
  };
  tag: 'Champion' | 'TSFM Best' | 'Ablation' | 'TSFM' | 'Baseline';
}

export interface MealForecastCohort {
  id: 'cgmacros' | 'shanghai_t2d';
  name: string;
  participants: number;
  mealWindows: number;
  carbType: string;
  cadence: string;
  protocol: string;
  models: MealForecastModelRow[];
}

export interface AiReadiPersonalizationRow {
  horizon: '+30 min' | '+60 min' | '+120 min';
  cohort: 'T2D' | 'Prediabetes' | 'Healthy';
  a0Mae: number;
  a1Mae: number;
  persistenceMae: number;
  delta: number;
  ci95: [number, number];
}

export interface ConformalDisparityRow {
  horizon: '+60 min' | '+120 min';
  targetPct: 80 | 90;
  t2dPct: number;
  healthyPct: number;
  gapPts: number;
  widthMgDl: number;
}

export interface DishVisionModelRow {
  name: string;
  top1: number;
  top3?: number;
  top5: number;
  tag: 'Lab Best' | 'Zero-shot' | 'Open-weights' | 'Claim Refuted';
}

export interface RagModelRow {
  name: string;
  pooledR5: number;
  enR5: number | null;
  urR5: number | null;
  ruR5: number | null;
  deltaPts: number;
  deltaCi95: [number, number] | null;
  ndcg5: number | null;
  exactAnswerR5: number | null;
  cpuLatencySec: number | null;
  cpuLatencyLabel: string;
  status: 'Shipped' | 'Lab-only (latency)' | 'Neutral' | 'Rejected';
}

export interface RagWinTieLossRow {
  lang: 'EN' | 'UR' | 'RU' | 'Pooled';
  label: string;
  n: number;
  improved: number;
  same: number;
  worse: number;
}

export interface FailureAnalysisGate {
  id: string;
  exp: string;
  title: string;
  severity: 'Deployment Gate' | 'Infra Constraint' | 'Clinical Fairness' | 'Data Pipeline' | 'Closed Track';
  metric: string;
  summary: string;
  decision: string;
}

export type ExperimentTrack =
  | 'Meal Forecasting'
  | 'AI-READI Scale & Fairness'
  | 'Dish Vision & Portion'
  | 'Multilingual RAG & Safety'
  | 'Calibration & Pipeline';

export interface ExperimentRegistryEntry {
  id: string;
  track: ExperimentTrack;
  method: string;
  outcome: string;
}

export const PROJECT_BOUNDARY: ProjectBoundarySpec = {
  privacyStatement:
    'Zero patient rows, zero private question text, zero credentials, and zero license-restricted model weights. All reported numbers are aggregate verified metrics from controlled offline experiments.',
  deployedApp: {
    label: 'Deployed Capstone App',
    scope: 'Two-person production capstone at COMSATS University Islamabad (Arsalan Qasim + Waqas Zafar)',
    components: [
      'FastAPI M1–M8 backend services with Fernet AES-128-CBC encryption and Expo/React Native mobile client',
      'Unified 4-way CLIP food & 55-SKU Pakistan barcode scanner + Gemini OCR label reader + chai sugar/gur math',
      'SciPy RK45 physics digital twin core with optional Twin-V2 Mode A LightGBM path & What-If simulator',
      'Hybrid EN/UR/RU RAG coach (MiniLM + BM25 + TF-IDF), BR-6 safety guards & bidirectional Live Voice (Azure TTS)',
    ],
  },
  offlineLab: {
    label: '47-Study Offline Research Lab',
    experimentCount: 47,
    owner: 'Arsalan Qasim',
    scope: 'Solely owned by Arsalan Qasim — NOT deployed unless explicitly gated into production',
    components: [
      'Strict leave-one-participant-out (LOPO) meal-response benchmarks across CGMacros & Shanghai T2D',
      '10 time-series foundation model (TSFM) families benchmarked with known-future carb covariates & fine-tuning',
      'AI-READI scale replication (3,925 subjects / 708,058 anchors, $0.10 Azure run) & split-conformal fairness audit',
      '180-query EN/UR/RU reranking latency studies, Pakistani dish vision audits & 5 structured failure analyses',
    ],
  },
};

export const HERO_LEDGER_HIGHLIGHTS = [
  {
    figure: '30.17',
    unit: 'mg/dL',
    label: 'CGMacros LOPO Rise MAE',
    detail: 'Personalized LightGBM (P1) — beating or tying 10 TSFM families across 45 subjects & 1,132 post-48h windows.',
  },
  {
    figure: '72.3%',
    unit: 'vs 88.7%',
    label: 'AI-READI T2D Conformal Gap',
    detail: 'Pooled 80% split-conformal calibration masked a 16.4-pt T2D undercoverage gap across 708,058 anchors (EXP-047).',
  },
  {
    figure: '36 + 55',
    unit: 'items',
    label: 'Pakistani Meal & Barcode Catalog',
    detail: 'Cooked local dishes with chai sugar/gur math, 55-SKU PK barcodes, Gemini label OCR, and EN/UR Live Voice.',
  },
] as const;

export const MEAL_FORECASTING_TRACK = {
  id: 'track_a',
  title: 'Meal-Response Forecasting (LOPO)',
  experiments: ['EXP-001', 'EXP-009', 'EXP-010', 'EXP-020'] as const,
  metricNote:
    'Target is post-meal glucose rise (mg/dL) under strict leave-one-participant-out (LOPO) evaluation on post-48h meal windows. Never compare directly with AI-READI ambient MAE.',
  tsfmConclusion: {
    familiesBenchmarked: 10,
    experimentIds: ['EXP-010', 'EXP-019', 'EXP-020', 'EXP-029', 'EXP-031', 'EXP-033', 'EXP-044', 'EXP-045'] as const,
    keyFinding:
      'Adding known-future carb covariates drove 8/8 significant gains in EXP-020 (CGMacros FT+cov −12.53 mg/dL vs FT), yet local personalized LightGBM remained champion on both cohorts.',
    cgmacrosFtCovDeltaVsFt: -12.53,
  },
  cohorts: [
    {
      id: 'cgmacros',
      name: 'CGMacros',
      participants: 45,
      mealWindows: 1132,
      carbType: 'Known carbs',
      cadence: '5-min CGM',
      protocol: 'LOPO, post-48h meal windows',
      models: [
        {
          name: 'Personalized LightGBM (P1)',
          key: 'gbdt_p1_stats',
          detail: '+12 48h personal stats',
          riseMae: 30.17,
          ci95: [26.67, 34.41],
          iauc120: 1898.8,
          iauc120Ci95: [1702.2, 2123.8],
          peakTimeMin: 40.0,
          peakTimeCi95: [37.2, 43.1],
          tag: 'Champion',
        },
        {
          name: 'Chronos-2 fine-tuned + carb',
          key: 'chronos2_ft_cov',
          detail: 'EXP-020 · paired vs P1: +1.78 [−1.00, +4.57] (tie)',
          riseMae: 31.95,
          ci95: [28.25, 35.92],
          iauc120: null,
          peakTimeMin: 42.0,
          pairedVsP1: { delta: 1.78, ci95: [-1.0, 4.57], verdict: 'Statistical tie' },
          tag: 'TSFM Best',
        },
        {
          name: 'Global LightGBM (P0)',
          key: 'gbdt_p0',
          detail: 'No personal stats',
          riseMae: 32.66,
          ci95: [28.15, 37.49],
          iauc120: 2115.9,
          peakTimeMin: null,
          tag: 'Ablation',
        },
        {
          name: 'Chronos-Bolt-small fine-tuned',
          key: 'chronos_bolt_ft',
          detail: 'EXP-010, no carb covariate',
          riseMae: 34.35,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Ridge regression',
          key: 'ridge',
          detail: 'Linear baseline',
          riseMae: 37.66,
          ci95: [31.59, 43.67],
          iauc120: 2219.9,
          peakTimeMin: 95.9,
          tag: 'Baseline',
        },
        {
          name: 'Chronos-2 fine-tuned (no carb)',
          key: 'chronos2_ft',
          detail: 'EXP-020, no covariate',
          riseMae: 44.47,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Chronos-2 zero-shot + carb',
          key: 'chronos2_zs_cov',
          detail: 'EXP-020, zero-shot covariate',
          riseMae: 48.67,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Chronos-2 zero-shot',
          key: 'chronos2_zs',
          detail: 'EXP-020, no covariate',
          riseMae: 50.85,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Persistence',
          key: 'persistence',
          detail: 'Carry-forward baseline',
          riseMae: 57.3,
          ci95: [50.79, 63.68],
          iauc120: 3002.4,
          peakTimeMin: 84.1,
          tag: 'Baseline',
        },
      ],
    },
    {
      id: 'shanghai_t2d',
      name: 'Shanghai T2D',
      participants: 102,
      mealWindows: 2324,
      carbType: 'Estimated carbs',
      cadence: '15-min CGM',
      protocol: 'LOPO, post-48h meal windows',
      models: [
        {
          name: 'Personalized LightGBM (P1)',
          key: 'gbdt_p1_stats',
          detail: '+12 48h personal stats',
          riseMae: 30.92,
          ci95: [28.67, 33.34],
          iauc120: 1995.7,
          iauc120Ci95: [1851.8, 2145.5],
          peakTimeMin: 47.6,
          peakTimeCi95: [45.2, 49.9],
          tag: 'Champion',
        },
        {
          name: 'Chronos-2 fine-tuned + carb',
          key: 'chronos2_ft_cov',
          detail: 'EXP-020 · paired vs P1: +2.82 [+1.23, +4.47] (P1 better)',
          riseMae: 33.75,
          ci95: [31.15, 36.45],
          iauc120: null,
          peakTimeMin: null,
          pairedVsP1: { delta: 2.82, ci95: [1.23, 4.47], verdict: 'P1 significantly better' },
          tag: 'TSFM Best',
        },
        {
          name: 'Chronos-2 fine-tuned (no carb)',
          key: 'chronos2_ft',
          detail: 'EXP-020, no covariate',
          riseMae: 38.59,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Chronos-2 zero-shot + carb',
          key: 'chronos2_zs_cov',
          detail: 'EXP-020, zero-shot covariate',
          riseMae: 47.25,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
        {
          name: 'Chronos-2 zero-shot',
          key: 'chronos2_zs',
          detail: 'EXP-020, no covariate',
          riseMae: 48.71,
          ci95: null,
          iauc120: null,
          peakTimeMin: null,
          tag: 'TSFM',
        },
      ],
    },
  ] satisfies MealForecastCohort[],
};

export const AIREADI_SCALE_TRACK = {
  id: 'track_a_scale',
  title: 'AI-READI Scale Replication & Conformal Fairness',
  experiments: ['EXP-046', 'EXP-047'] as const,
  metricNote:
    'Ambient glucose forecasting (no meal logs) — distinct target and evaluation protocol from meal-rise MAE.',
  cohort: {
    totalSubjects: 3925,
    totalAnchors: 708058,
    azureVmCostUsd: 0.1,
    subgroups: [
      { name: 'T2D', subjects: 1737, anchors: 311757 },
      { name: 'Prediabetes', subjects: 1036, anchors: 187401 },
      { name: 'Healthy', subjects: 1152, anchors: 208900 },
    ],
  },
  exp046Personalization: {
    summary:
      'All 9/9 cohort × horizon cells statistically significant (negative A1 − A0 confirms 48h personal stats reduce ambient MAE).',
    significantCells: '9/9',
    rows: [
      { horizon: '+30 min', cohort: 'T2D', a0Mae: 12.28, a1Mae: 12.11, persistenceMae: 13.22, delta: -0.172, ci95: [-0.197, -0.148] },
      { horizon: '+30 min', cohort: 'Prediabetes', a0Mae: 10.51, a1Mae: 10.38, persistenceMae: 11.43, delta: -0.13, ci95: [-0.159, -0.101] },
      { horizon: '+30 min', cohort: 'Healthy', a0Mae: 10.08, a1Mae: 9.99, persistenceMae: 11.15, delta: -0.091, ci95: [-0.116, -0.066] },
      { horizon: '+60 min', cohort: 'T2D', a0Mae: 18.45, a1Mae: 17.86, persistenceMae: 19.81, delta: -0.585, ci95: [-0.645, -0.525] },
      { horizon: '+60 min', cohort: 'Prediabetes', a0Mae: 14.18, a1Mae: 13.86, persistenceMae: 15.73, delta: -0.322, ci95: [-0.383, -0.259] },
      { horizon: '+60 min', cohort: 'Healthy', a0Mae: 12.67, a1Mae: 12.47, persistenceMae: 14.43, delta: -0.192, ci95: [-0.239, -0.145] },
      { horizon: '+120 min', cohort: 'T2D', a0Mae: 24.37, a1Mae: 22.99, persistenceMae: 27.18, delta: -1.387, ci95: [-1.507, -1.266] },
      { horizon: '+120 min', cohort: 'Prediabetes', a0Mae: 16.6, a1Mae: 16.02, persistenceMae: 19.73, delta: -0.578, ci95: [-0.683, -0.471] },
      { horizon: '+120 min', cohort: 'Healthy', a0Mae: 14.23, a1Mae: 13.93, persistenceMae: 17.24, delta: -0.304, ci95: [-0.376, -0.232] },
    ] satisfies AiReadiPersonalizationRow[],
  },
  exp047ConformalFairness: {
    horizonRule: {
      description: 'GBDT beat Ridge at every horizon including +30 min.',
      horizon: '+30 min',
      gbdtMae: 11.03,
      ridgeMae: 11.5,
      delta: 0.474,
      ci95: [0.448, 0.5] as [number, number],
    },
    pooledCoverageNote:
      'Pooled split-conformal coverage appeared near-nominal overall (80% target: 80.0–80.4%; 90% target: 89.9–90.2%), yet 6/24 cohort × horizon × target cells fell outside ±5 percentage points.',
    pooled80Range: [80.0, 80.4] as [number, number],
    pooled90Range: [89.9, 90.2] as [number, number],
    cellsOutside5Pts: '6/24',
    disparities: [
      { horizon: '+60 min', targetPct: 80, t2dPct: 74.3, healthyPct: 85.9, gapPts: 11.6, widthMgDl: 47.2 },
      { horizon: '+120 min', targetPct: 80, t2dPct: 72.3, healthyPct: 88.7, gapPts: 16.4, widthMgDl: 57.9 },
      { horizon: '+120 min', targetPct: 90, t2dPct: 84.7, healthyPct: 95.7, gapPts: 11.0, widthMgDl: 83.7 },
    ] satisfies ConformalDisparityRow[],
    takeaway:
      'Aggregate nominal coverage hides systematic cohort unfairness — per-cohort calibration is mandatory before showing uncertainty bands.',
  },
};

export const DISH_VISION_TRACK = {
  id: 'track_b',
  title: 'Pakistani Dish Vision & Open-Weights Audit',
  experiments: ['EXP-004', 'EXP-016', 'EXP-021', 'EXP-022'] as const,
  poolT: {
    split: 'Pool T held-out SMF test split',
    images: 1466,
    classes: 54,
    pairedTop5GainVsVitB32: { deltaPts: 13.6, ci95: [11.7, 15.8] as [number, number] },
    models: [
      { name: 'Trained linear head on frozen CLIP', top1: 70.8, top3: 89.4, top5: 93.8, tag: 'Lab Best' },
      { name: 'CLIP ViT-L/14 zero-shot', top1: 58.9, top3: 80.2, top5: 88.0, tag: 'Zero-shot' },
      { name: 'CLIP ViT-B/32 zero-shot', top1: 48.4, top3: 70.4, top5: 80.2, tag: 'Zero-shot' },
    ] satisfies DishVisionModelRow[],
  },
  common15Class: {
    split: 'Common 15-class apples-to-apples subset',
    images: 414,
    glycocareClaimRefuted: {
      claimedAccuracyPct: 87.5,
      observed15ClassTop1Pct: 45.4,
      observedSmf2699Top1Pct: 43.4,
      smf2699Images: 2699,
    },
    models: [
      { name: 'Trained CLIP linear head', top1: 73.2, top5: 92.0, tag: 'Lab Best' },
      { name: 'CLIP ViT-L/14 zero-shot', top1: 61.6, top5: 88.4, tag: 'Zero-shot' },
      { name: 'dima806 ViT', top1: 55.3, top5: 82.1, tag: 'Open-weights' },
      { name: 'CLIP ViT-B/32 zero-shot', top1: 50.7, top5: 81.4, tag: 'Zero-shot' },
      { name: 'GlycoCare+ (open-weights)', top1: 45.4, top5: 73.2, tag: 'Claim Refuted' },
    ] satisfies DishVisionModelRow[],
  },
  caveats: [
    'Lab-only weights: SMF dataset licensing prohibits redistributing SMF-trained model weights.',
    'Scraped web food photography does not represent real Pakistani home lighting, overhead angles, or mixed plates.',
  ],
};

export const MULTILINGUAL_RAG_TRACK = {
  id: 'track_c',
  title: 'Multilingual RAG Reranking & CPU Latency',
  experiments: ['EXP-040', 'EXP-040 top-k follow-up'] as const,
  benchmark: {
    questionsTotal: 180,
    questionsPerLang: { EN: 60, UR: 60, RU: 60 },
    corpusEntries: 105,
    grades: 'Lab-extended graded benchmark',
  },
  models: [
    {
      name: 'Nemotron-3.5-Rerank-1B (top-20)',
      pooledR5: 60.39,
      enR5: 66.3,
      urR5: 58.99,
      ruR5: 55.88,
      deltaPts: 5.8,
      deltaCi95: [3.3, 8.3],
      ndcg5: 74.79,
      exactAnswerR5: 80.12,
      cpuLatencySec: 19.0,
      cpuLatencyLabel: '~19s/query CPU (1.046 s/pair × 18.13 avg pairs)',
      status: 'Lab-only (latency)',
    },
    {
      name: 'Nemotron-3.5-Rerank-1B (top-10)',
      pooledR5: 59.32,
      enR5: 65.98,
      urR5: 57.61,
      ruR5: 54.37,
      deltaPts: 4.7,
      deltaCi95: null,
      ndcg5: null,
      exactAnswerR5: null,
      cpuLatencySec: 10.0,
      cpuLatencyLabel: '~10s/query CPU estimate',
      status: 'Lab-only (latency)',
    },
    {
      name: 'Shipped hybrid (MiniLM + BM25 + TF-IDF)',
      pooledR5: 54.62,
      enR5: 60.92,
      urR5: 52.11,
      ruR5: 50.83,
      deltaPts: 0.0,
      deltaCi95: null,
      ndcg5: 67.75,
      exactAnswerR5: 71.69,
      cpuLatencySec: null,
      cpuLatencyLabel: 'Production baseline (sub-second)',
      status: 'Shipped',
    },
    {
      name: 'Nemotron-3.5-Rerank-1B (top-5)',
      pooledR5: 54.62,
      enR5: null,
      urR5: null,
      ruR5: null,
      deltaPts: 0.0,
      deltaCi95: null,
      ndcg5: null,
      exactAnswerR5: null,
      cpuLatencySec: null,
      cpuLatencyLabel: 'Pure reorder of top-5',
      status: 'Neutral',
    },
    {
      name: 'Qwen3-0.6B untrained (top-20)',
      pooledR5: 49.64,
      enR5: 59.99,
      urR5: 46.74,
      ruR5: 42.2,
      deltaPts: -5.0,
      deltaCi95: [-8.7, -1.3],
      ndcg5: null,
      exactAnswerR5: null,
      cpuLatencySec: null,
      cpuLatencyLabel: 'Evaluated offline',
      status: 'Rejected',
    },
    {
      name: 'Mavkif mT5 reranker (top-20)',
      pooledR5: 46.03,
      enR5: 51.33,
      urR5: 42.02,
      ruR5: 44.74,
      deltaPts: -8.6,
      deltaCi95: [-13.3, -4.1],
      ndcg5: null,
      exactAnswerR5: null,
      cpuLatencySec: null,
      cpuLatencyLabel: 'Evaluated offline',
      status: 'Rejected',
    },
  ] satisfies RagModelRow[],
  winTieLossTop20VsShipped: [
    { lang: 'EN', label: 'English', n: 60, improved: 20, same: 32, worse: 8 },
    { lang: 'UR', label: 'Urdu', n: 60, improved: 15, same: 41, worse: 4 },
    { lang: 'RU', label: 'Roman Urdu', n: 60, improved: 14, same: 42, worse: 4 },
    { lang: 'Pooled', label: 'Pooled', n: 180, improved: 49, same: 115, worse: 16 },
  ] satisfies RagWinTieLossRow[],
  caveats: [
    'Measures retrieval Recall@5 ≥ 1 and nDCG@5 only — not downstream answer factual correctness.',
    'Roman Urdu gain on the smaller lab-only-graded subset was inconclusive (+1.5 pts [−5.7, +8.9]).',
    'Kept out of the live chat path due to ~19s/query CPU latency (1.046 s/pair × 18.13 avg pairs).',
  ],
};

export const FAILURE_ANALYSES: FailureAnalysisGate[] = [
  {
    id: 'fail-rag-regressions',
    exp: 'EXP-040',
    title: '16 Multilingual Retrieval Regressions',
    severity: 'Deployment Gate',
    metric: '16 / 180 regressed',
    summary:
      'Even the winning Nemotron-3.5-Rerank-1B (top-20) reranker regressed 16 of 180 questions (8 EN, 4 UR, 4 RU) relative to the shipped hybrid retriever.',
    decision:
      'Kept unshipped pending independent human relevance judgments and lower-latency serving hardware.',
  },
  {
    id: 'fail-cpu-latency',
    exp: 'EXP-040',
    title: 'CPU Latency Bottleneck',
    severity: 'Infra Constraint',
    metric: '~19s / query CPU',
    summary:
      'Measured reranker throughput was 1.046 s/pair × 18.13 average candidate pairs (≈19s/query on CPU; ≈10s/query at top-10), violating interactive chat budgets.',
    decision: 'Kept out of the production chat path until GPU or quantized reranking is justified.',
  },
  {
    id: 'fail-conformal-t2d',
    exp: 'EXP-047',
    title: 'T2D Conformal Undercoverage',
    severity: 'Clinical Fairness',
    metric: '72.3% vs 88.7% @ 80%',
    summary:
      'Aggregate split-conformal coverage looked calibrated (80.0–80.4%), but at +120 min T2D hit 72.3% while healthy subjects reached 88.7% (6/24 cells outside ±5 pts).',
    decision: 'Reject pooled calibration — mandate per-cohort conformal calibration before surfacing intervals.',
  },
  {
    id: 'fail-gap-cliff',
    exp: 'EXP-008',
    title: '60-min Pre-Meal Gap Cliff',
    severity: 'Data Pipeline',
    metric: '100% window attrition',
    summary:
      'A contiguous 60-min CGM dropout ending at meal start caused 100% window attrition — a binary cliff failure rather than gradual accuracy degradation.',
    decision: 'Surface explicit missingness gates and refuse silent imputation across pre-meal windows.',
  },
  {
    id: 'fail-depth-portion',
    exp: 'EXP-016',
    title: 'Monocular Depth Portion Failure',
    severity: 'Closed Track',
    metric: '59.4–73.7% palao MAPE',
    summary:
      'Three monocular depth model families × two formulations failed the ≤20% MAPE acceptance bar (palao MAPE ranged 59.4–73.7%).',
    decision: 'Closed vision-based portion estimation on evidence instead of shipping unreliable calorie guesses.',
  },
];

export const EXPERIMENT_REGISTRY: ExperimentRegistryEntry[] = [
  { id: 'EXP-001', track: 'Meal Forecasting', method: 'Meal model comparison on Shanghai, CGMacros and Ohio', outcome: 'Personalized trees led on peak rise in the two main cohorts.' },
  { id: 'EXP-002', track: 'AI-READI Scale & Fairness', method: 'Nested participant holdout for prediction intervals', outcome: 'Coverage met tolerance in 16 cells. Width poorly ranked difficult meals.' },
  { id: 'EXP-003', track: 'Meal Forecasting', method: 'Forecast horizons from 30 to 120 minutes', outcome: 'Error increased with horizon.' },
  { id: 'EXP-004', track: 'Dish Vision & Portion', method: 'CLIP dish shortlist on local and SMF photos', outcome: 'Trained head improved top-five accuracy on covered classes.' },
  { id: 'EXP-005', track: 'Calibration & Pipeline', method: 'Propagated carbohydrate measurement noise', outcome: 'Input error affected forecast quality; informed Twin-V2 noise ensemble.' },
  { id: 'EXP-006', track: 'Multilingual RAG & Safety', method: 'Multilingual retrieval', outcome: 'Established a graded question set and measured hybrid recall.' },
  { id: 'EXP-007', track: 'Multilingual RAG & Safety', method: 'Coach safety checks', outcome: 'Tested 64 initial scenarios with later multilingual extensions.' },
  { id: 'EXP-008', track: 'Calibration & Pipeline', method: 'Sensor gaps and timestamp perturbations', outcome: 'Identified 100% window attrition cliff under contiguous 60-min pre-meal block gaps.' },
  { id: 'EXP-009', track: 'Meal Forecasting', method: 'Participant summary features', outcome: 'Improved peak-rise MAE on Shanghai and CGMacros.' },
  { id: 'EXP-010', track: 'Meal Forecasting', method: 'Chronos-Bolt fine-tuning', outcome: 'Improved over zero-shot on CGMacros (34.35 MAE) but lacked meal covariates.' },
  { id: 'EXP-011', track: 'Meal Forecasting', method: 'Post-meal scoring protocol', outcome: 'Peak-rise and exposure errors differentiated models.' },
  { id: 'EXP-012', track: 'Calibration & Pipeline', method: 'Health-context features', outcome: 'Limited data availability constrained the comparison.' },
  { id: 'EXP-013', track: 'Calibration & Pipeline', method: 'Personalization history length', outcome: 'Insufficient records for a 14-day comparison on both main cohorts.' },
  { id: 'EXP-014', track: 'Calibration & Pipeline', method: 'Residual drift monitoring', outcome: 'Partial support for a rolling error trigger.' },
  { id: 'EXP-015', track: 'AI-READI Scale & Fairness', method: 'Adaptive conformal intervals', outcome: 'Met coverage criteria in the tested settings.' },
  { id: 'EXP-016', track: 'Dish Vision & Portion', method: 'Monocular portion estimation', outcome: 'No candidate passed initial screening (59.4–73.7% palao MAPE); closed on evidence.' },
  { id: 'EXP-017', track: 'Dish Vision & Portion', method: 'Nutrition5k elicitation simulation', outcome: 'Four questions minimized error in the noisy comparison; informed chai sweetener prompts.' },
  { id: 'EXP-018', track: 'AI-READI Scale & Fairness', method: 'Exposure uncertainty', outcome: 'Difficulty ranking helped; interval efficiency hypothesis failed.' },
  { id: 'EXP-019', track: 'Meal Forecasting', method: 'Ambient Chronos-Bolt forecasts', outcome: 'No replacement for the existing baseline.' },
  { id: 'EXP-020', track: 'Meal Forecasting', method: 'Chronos-2 with future carbs', outcome: 'Covariates improved all 8/8 comparisons (−12.53 mg/dL on CGMacros); tied trees on CGMacros, P1 won Shanghai.' },
  { id: 'EXP-021', track: 'Dish Vision & Portion', method: 'GlycoCare+ recognition audit', outcome: 'Did not meet tested criteria (45.4% 15-class / 43.4% SMF vs 87.5% claim).' },
  { id: 'EXP-022', track: 'Dish Vision & Portion', method: 'SMF classification comparison', outcome: 'Trained linear head reached 93.8% top-five on 1,466 held-out images.' },
  { id: 'EXP-023', track: 'Calibration & Pipeline', method: 'DiaTrend long histories', outcome: 'Mixed outcomes with sparse long-term follow-up.' },
  { id: 'EXP-024', track: 'Multilingual RAG & Safety', method: 'DunbaaBERT retrieval', outcome: 'Urdu recall below the hybrid baseline.' },
  { id: 'EXP-025', track: 'Calibration & Pipeline', method: 'Walk coefficient and constants audit', outcome: 'Proposed effect bound remained unresolved; kept explicit hypothetical disclosure.' },
  { id: 'EXP-026', track: 'Calibration & Pipeline', method: 'Cold-start phenotype defaults', outcome: 'Identified candidate replacements for baseline parameters.' },
  { id: 'EXP-027', track: 'Dish Vision & Portion', method: 'Volume height factor', outcome: 'Could not identify a pooled replacement.' },
  { id: 'EXP-028', track: 'Dish Vision & Portion', method: 'Dish density estimates', outcome: 'Identified a candidate density revision for daal mash.' },
  { id: 'EXP-029', track: 'Meal Forecasting', method: 'Chronos-3 zero-shot', outcome: 'Did not meet the comparison criterion.' },
  { id: 'EXP-030', track: 'Multilingual RAG & Safety', method: 'Urdu chunking', outcome: 'No supported retrieval improvement.' },
  { id: 'EXP-031', track: 'Meal Forecasting', method: 'Additional time-series candidates', outcome: 'No candidate advanced. Licensing constrained one option.' },
  { id: 'EXP-032', track: 'Calibration & Pipeline', method: 'T1D-UOM sleep features', outcome: 'No clear difference.' },
  { id: 'EXP-033', track: 'Meal Forecasting', method: 'Timestral', outcome: 'Zero-shot criterion failed. Fine-tuning exceeded available compute.' },
  { id: 'EXP-034', track: 'Meal Forecasting', method: 'OpenCGM frozen features', outcome: 'No clear gain on either cohort.' },
  { id: 'EXP-035', track: 'Meal Forecasting', method: 'CGMacros meal-image features', outcome: 'No clear gain from feature fusion.' },
  { id: 'EXP-036', track: 'Calibration & Pipeline', method: 'DOCAS alignment', outcome: 'Stopped at feasibility review before model execution.' },
  { id: 'EXP-037', track: 'Calibration & Pipeline', method: 'GlucoChinook masked inputs', outcome: 'Required data missing. No inference run.' },
  { id: 'EXP-038', track: 'Meal Forecasting', method: 'Insulin-aware trees and DOCAS', outcome: 'Stopped at data eligibility check.' },
  { id: 'EXP-039', track: 'Meal Forecasting', method: 'GlucoPRISM embeddings', outcome: 'No clear gain on either cohort.' },
  { id: 'EXP-040', track: 'Multilingual RAG & Safety', method: 'Reranking 180 multilingual queries', outcome: 'Top-20 Recall@5 rose +5.8 pts (60.39%) at ~19s/query CPU; 16/180 regressed, kept offline.' },
  { id: 'EXP-041', track: 'Meal Forecasting', method: 'Meal-image residual fusion', outcome: 'Performed worse in the tested configuration.' },
  { id: 'EXP-042', track: 'Meal Forecasting', method: 'Chronos-Bolt extension', outcome: 'Training package prepared. No model run.' },
  { id: 'EXP-043', track: 'Multilingual RAG & Safety', method: 'Roman Urdu reader benchmark', outcome: 'Completed the reader subsample only.' },
  { id: 'EXP-044', track: 'Meal Forecasting', method: 'TabPFN-TS', outcome: 'Did not meet the target on CGMacros.' },
  { id: 'EXP-045', track: 'Meal Forecasting', method: 'Tafsut adapter', outcome: 'Small covariate effect did not establish an overall win.' },
  { id: 'EXP-046', track: 'AI-READI Scale & Fairness', method: 'AI-READI personalization (3,925 subjects)', outcome: 'Lower ambient MAE across all 9/9 cohort × horizon combinations.' },
  { id: 'EXP-047', track: 'AI-READI Scale & Fairness', method: 'AI-READI horizon and conformal coverage audit', outcome: 'GBDT beat Ridge at +30m (11.03 vs 11.50); 6/24 conformal cells failed ±5 pt tolerance (T2D 72.3% vs Healthy 88.7%).' },
];
