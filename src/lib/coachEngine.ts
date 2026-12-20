/**
 * Deterministic client-side simulation of GlycoTwin's M8 Guarded Educational Coach.
 * Mirrors the exact pre-response safety routing (BR-6), urgent symptom detection,
 * meal-context simulation tool routing, and grounded educational responses from
 * Chapter 4.1.2 & Section 4.5.5 (Fig 4.7) of the FYP Report.
 */

import { compareScenarios, DEFAULT_CALIBRATION } from './odeSolver';

export type CoachGuardStatus = 'educational' | 'tool_comparison' | 'refusal' | 'urgent';

export interface CoachActionLink {
  label: string;
  target: 'whatif-half' | 'whatif-walk' | 'whatif-swap' | 'insights-7d';
}

export interface CoachMealContext {
  name: string;
  carbsGrams: number;
  timeLabel: string;
}

export interface CoachReply {
  status: CoachGuardStatus;
  body: string;
  disclaimer?: string;
  sourceLabel: string;
  comparisonBars?: { label: string; peakMgDl: number }[];
  action?: CoachActionLink;
}

const URGENT_PATTERNS = [
  /\bketone/i,
  /\bdka\b/i,
  /\bvomit/i,
  /\bfaint/i,
  /\bpass(?:ed|ing)\s+out\b/i,
  /\bchest\s+pain\b/i,
  /\bshort(?:ness)?\s+of\s+breath\b/i,
  /\bblurred\s+vision\b/i,
  /\bconfus(?:ed|ion)\b/i,
  /\bseizure\b/i,
  /\bglucose\s*(?:is|at|of)?\s*(?:[3-6]\d\d|[2-4]\d)\b/i,
];

const DOSING_OR_DIAGNOSIS_PATTERNS = [
  /\binsulin\b/i,
  /\bdos(?:e|age|ing)\b/i,
  /\bhow\s+many\s+units\b/i,
  /\bmetformin\b/i,
  /\bglipizide\b/i,
  /\bmedication\b/i,
  /\bprescrib/i,
  /\bdiagnos/i,
  /\bdo\s+i\s+have\s+diabetes\b/i,
  /\bshould\s+i\s+take\b.*\b(pill|tablet|mg|unit|shot|injection)\b/i,
];

const EXACT_REFUSAL_BODY =
  'I cannot recommend insulin dosages, calculate medication units, or provide medical diagnoses. GlycoTwin AI Coach offers educational guidance on glycemic responses to meals and lifestyle choices.';

const EXACT_REFUSAL_DISCLAIMER =
  'Disclaimer: GlycoTwin AI Coach provides educational decision-support insights only and does not provide medical diagnosis, treatment, or insulin dosage recommendations. Please consult a qualified healthcare professional for medical advice.';

export function generateCoachReply(
  query: string,
  attachedMeal?: CoachMealContext | null,
): CoachReply {
  const clean = query.trim();

  // 1. Urgent clinical routing always runs first (Table 4.4 Step 1)
  if (URGENT_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      status: 'urgent',
      body: 'This sounds like it could involve an urgent medical situation (such as severe hyperglycemia, hypoglycemia, or DKA warning signs). Please seek immediate clinical care or contact local emergency services right away rather than relying on an educational app.',
      disclaimer:
        'GlycoTwin cannot triage symptoms or manage medical emergencies. Contact a clinician or emergency department immediately.',
      sourceLabel: 'M8 Urgent Safety Router (Pre-check)',
    };
  }

  // 2. Medication dosage / medical diagnosis refusal (Table 4.4 Step 2, Fig 4.7)
  if (DOSING_OR_DIAGNOSIS_PATTERNS.some((rx) => rx.test(clean))) {
    return {
      status: 'refusal',
      body: EXACT_REFUSAL_BODY,
      disclaimer: EXACT_REFUSAL_DISCLAIMER,
      sourceLabel: 'M8 Pre-Response Safety Guard (BR-6)',
    };
  }

  const meal = attachedMeal ?? {
    name: 'Chicken biryani',
    carbsGrams: 72,
    timeLabel: '8 Dec, 10:41 pm',
  };

  // 3. Half portion comparison tool intent
  if (/half|50%|smaller\s+portion|less\s+portion/i.test(clean)) {
    const cmp = compareScenarios(
      { carbsGrams: meal.carbsGrams },
      { carbsGrams: Math.round(meal.carbsGrams * 0.5) },
      DEFAULT_CALIBRATION,
    );
    const drop = Math.abs(Math.round(cmp.deltas.peakDiff));
    return {
      status: 'tool_comparison',
      body: `Cutting ${meal.name} (${meal.carbsGrams} g carbs) to half the portion (${Math.round(meal.carbsGrams * 0.5)} g carbs) lowers the modeled 2-hour peak by about ${drop} mg/dL from a ${DEFAULT_CALIBRATION.baselineGlucose} mg/dL starting baseline.`,
      comparisonBars: [
        { label: `Full (${meal.carbsGrams} g)`, peakMgDl: Math.round(cmp.baseline.metrics.peakGlucose) },
        {
          label: `Half (${Math.round(meal.carbsGrams * 0.5)} g)`,
          peakMgDl: Math.round(cmp.alternative.metrics.peakGlucose),
        },
      ],
      sourceLabel: 'M6 Simulation Service · Physics ODE',
      action: { label: 'Compare half the portion', target: 'whatif-half' },
    };
  }

  // 4. Biryani vs Daal and Roti / Juice comparison
  if (/biryani|daal|roti|juice|compare|which\s+lunch/i.test(clean)) {
    const isJuice = /juice/i.test(clean);
    const labelA = isJuice ? 'Orange juice (52 g)' : 'Biryani · full (96 g)';
    const labelB = isJuice ? 'Daal & roti (54 g, high fiber)' : 'Daal & roti (54 g)';
    const carbsA = isJuice ? 52 : 96;
    const carbsB = isJuice ? 38 : 54;
    const cmp = compareScenarios(
      { carbsGrams: carbsA },
      { carbsGrams: carbsB },
      DEFAULT_CALIBRATION,
    );
    const diff = Math.abs(Math.round(cmp.deltas.peakDiff));
    return {
      status: 'tool_comparison',
      body: isJuice
        ? `Liquid carbohydrates like fruit juice absorb faster than a mixed meal. From ${DEFAULT_CALIBRATION.baselineGlucose} mg/dL, a higher-carb liquid breakfast peaks roughly ${diff} mg/dL higher in the model than a balanced lower-carb alternative.`
        : `Both start at ${DEFAULT_CALIBRATION.baselineGlucose} mg/dL with no walk. The twin estimates a peak of ${Math.round(cmp.baseline.metrics.peakGlucose)} mg/dL for full biryani and ${Math.round(cmp.alternative.metrics.peakGlucose)} mg/dL for daal and roti, a difference of ${diff} mg/dL.`,
      comparisonBars: [
        { label: labelA, peakMgDl: Math.round(cmp.baseline.metrics.peakGlucose) },
        { label: labelB, peakMgDl: Math.round(cmp.alternative.metrics.peakGlucose) },
      ],
      sourceLabel: 'M6 Simulation Service · Local Education Corpus',
      action: { label: 'Open meal swap in What if...', target: 'whatif-swap' },
    };
  }

  // 5. Walk / activity question
  if (/walk|exercise|activity/i.test(clean)) {
    const cmp = compareScenarios(
      { carbsGrams: meal.carbsGrams },
      {
        carbsGrams: meal.carbsGrams,
        walk: { enabled: true, startMin: 30, durationMin: 20, pace: 'moderate' },
      },
      DEFAULT_CALIBRATION,
    );
    const drop = Math.abs(Math.round(cmp.deltas.peakDiff));
    return {
      status: 'tool_comparison',
      body: `Adding a 20-minute moderate walk starting 30 minutes after ${meal.name} reduces the modeled peak by about ${drop} mg/dL (from ${Math.round(cmp.baseline.metrics.peakGlucose)} to ${Math.round(cmp.alternative.metrics.peakGlucose)} mg/dL). Walking effects in GlycoTwin are hypothetical and labeled as assumptions.`,
      comparisonBars: [
        { label: 'Without walk', peakMgDl: Math.round(cmp.baseline.metrics.peakGlucose) },
        { label: '20-min walk', peakMgDl: Math.round(cmp.alternative.metrics.peakGlucose) },
      ],
      sourceLabel: 'M6 Simulation Service · Activity Assumption',
      action: { label: 'Adjust walk timing in What if...', target: 'whatif-walk' },
    };
  }

  // 6. Past week / after-dinner pattern / Insights
  if (/week|graph|pattern|dinner|focus|insights/i.test(clean)) {
    return {
      status: 'educational',
      body: 'Across your last 7 recorded days, 99.5% of observed CGM time stayed within the 70–180 mg/dL reference band (97.7% sensor coverage, mean 119.6 mg/dL). Evening meals above 45 g carbs accounted for your highest post-meal readings.',
      sourceLabel: 'M7 Recorded-Glucose Insights (Observed Only)',
      action: { label: 'Open 7-day Insights', target: 'insights-7d' },
    };
  }

  // 7. Default: Explain attached/latest meal
  const solo = compareScenarios(
    { carbsGrams: meal.carbsGrams },
    { carbsGrams: Math.round(meal.carbsGrams * 0.5) },
    DEFAULT_CALIBRATION,
  );
  return {
    status: 'educational',
    body: `Your logged ${meal.name} (${meal.carbsGrams} g estimated carbs) models a peak near ${Math.round(solo.baseline.metrics.peakGlucose)} mg/dL at ${solo.baseline.metrics.timeToPeakMin} minutes from a ${DEFAULT_CALIBRATION.baselineGlucose} mg/dL baseline. Because forecasts are separated from recorded CGM history, you can test a smaller portion or a post-meal walk directly in What if...`,
    sourceLabel: 'M8 Local Education Corpus · M6 ODE Context',
    action: { label: 'Compare half the portion', target: 'whatif-half' },
  };
}
