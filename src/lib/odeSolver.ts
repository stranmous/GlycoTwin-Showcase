/**
 * GlycoTwin client-side glucose-insulin ODE solver.
 *
 * Implements the explicit physiological model documented in Chapter 4.1.1
 * of the GlycoTwin FYP Report (p. 26):
 *   R_a(t) = D * k_abs^2 * t * exp(-k_abs * t)
 *   dG/dt  = -S_i * m_walk(t) * I * (G - G_b) + R_a(t)
 *   dI/dt  = 0.01 * max(0, G - G_b) - 0.1 * (I - 10)
 *
 * Integrated with fixed-step 4th-order Runge-Kutta (dt = 0.25 min) over
 * 0-120 minutes, matching SciPy RK45 within < 0.3 mg/dL on reported curves.
 * Output is bounded to [20, 600] mg/dL to mirror the FastAPI solver contract.
 */

export interface CalibrationParams {
  baselineGlucose: number; // G_b in mg/dL (e.g. 110)
  insulinSensitivity: number; // S_i (e.g. 0.0015)
  carbAbsorptionRate: number; // k_abs in 1/min (e.g. 0.06)
}

export type WalkPace = 'easy' | 'moderate';

export interface WalkScenario {
  enabled: boolean;
  startMin: number; // minutes after meal (0-90)
  durationMin: number; // minutes (10-60)
  pace: WalkPace; // easy = 0.6 intensity, moderate = 1.0 intensity
}

export interface SplitMealScenario {
  enabled: boolean;
  secondPortionRatio: number; // 0-0.6 (e.g. 0.45 = 45% eaten later)
  delayMin: number; // minutes after meal start (e.g. 45)
}

export interface MealScenarioInput {
  carbsGrams: number;
  initialGlucose?: number; // defaults to calibration.baselineGlucose
  walk?: WalkScenario;
  split?: SplitMealScenario;
}

export interface TrajectoryPoint {
  minute: number;
  glucose: number;
}

export interface TrajectoryMetrics {
  peakGlucose: number;
  timeToPeakMin: number;
  endGlucose: number;
  iAUC: number; // mg*min/dL above baseline
  timeAbove180Min: number;
}

export interface TrajectoryResult {
  points: TrajectoryPoint[]; // 5-minute grid (25 points: 0..120)
  finePoints: TrajectoryPoint[]; // 1-minute grid (121 points) for smooth SVG rendering
  metrics: TrajectoryMetrics;
}

export interface ScenarioComparisonResult {
  baseline: TrajectoryResult;
  alternative: TrajectoryResult;
  deltas: {
    peakDiff: number; // alternative - baseline (negative = lower peak)
    timeToPeakDiff: number;
    iAUCDiff: number;
    timeAbove180Diff: number;
  };
  assumptions: string[];
}

export const DEFAULT_CALIBRATION: CalibrationParams = {
  baselineGlucose: 110,
  insulinSensitivity: 0.0015,
  carbAbsorptionRate: 0.06,
};

const HORIZON_MIN = 120;
const DT = 0.25;
const MIN_GLUCOSE = 20;
const MAX_GLUCOSE = 600;

function clampGlucose(value: number): number {
  return Math.max(MIN_GLUCOSE, Math.min(MAX_GLUCOSE, value));
}

function getWalkIntensity(pace: WalkPace): number {
  return pace === 'moderate' ? 1.0 : 0.6;
}

function computeCarbAppearance(
  t: number,
  carbsGrams: number,
  kAbs: number,
  split?: SplitMealScenario,
): number {
  const safeCarbs = Math.max(0, carbsGrams);
  if (safeCarbs === 0) return 0;

  const k2 = kAbs * kAbs;

  if (split?.enabled && split.secondPortionRatio > 0 && split.secondPortionRatio < 1) {
    const d1 = safeCarbs * (1 - split.secondPortionRatio);
    const d2 = safeCarbs * split.secondPortionRatio;
    let ra = d1 * k2 * t * Math.exp(-kAbs * t);
    if (t > split.delayMin) {
      const td = t - split.delayMin;
      ra += d2 * k2 * td * Math.exp(-kAbs * td);
    }
    return ra;
  }

  return safeCarbs * k2 * t * Math.exp(-kAbs * t);
}

function computeWalkMultiplier(t: number, walk?: WalkScenario): number {
  if (!walk?.enabled || walk.durationMin <= 0) return 1.0;
  if (t >= walk.startMin && t <= walk.startMin + walk.durationMin) {
    return 1.0 + 0.5 * getWalkIntensity(walk.pace);
  }
  return 1.0;
}

export function simulateTrajectory(
  input: MealScenarioInput,
  calibration: CalibrationParams = DEFAULT_CALIBRATION,
): TrajectoryResult {
  const Gb = clampGlucose(calibration.baselineGlucose);
  const Si = Math.max(0.0002, calibration.insulinSensitivity);
  const kAbs = Math.max(0.01, calibration.carbAbsorptionRate);

  let G = clampGlucose(input.initialGlucose ?? Gb);
  let I = 10.0;

  const steps = Math.round(HORIZON_MIN / DT);
  const finePoints: TrajectoryPoint[] = [];
  const points: TrajectoryPoint[] = [];

  const deriv = (t: number, g: number, ins: number): [number, number] => {
    const ra = computeCarbAppearance(t, input.carbsGrams, kAbs, input.split);
    const walkMult = computeWalkMultiplier(t, input.walk);
    const dG = -Si * walkMult * ins * (g - Gb) + ra;
    const dI = 0.01 * Math.max(0, g - Gb) - 0.1 * (ins - 10.0);
    return [dG, dI];
  };

  for (let step = 0; step <= steps; step += 1) {
    const t = step * DT;

    if (step % 4 === 0) {
      finePoints.push({ minute: Math.round(t), glucose: G });
    }
    if (step % 20 === 0) {
      points.push({ minute: Math.round(t), glucose: G });
    }

    if (step === steps) break;

    const [k1g, k1i] = deriv(t, G, I);
    const [k2g, k2i] = deriv(t + DT / 2, G + (DT * k1g) / 2, I + (DT * k1i) / 2);
    const [k3g, k3i] = deriv(t + DT / 2, G + (DT * k2g) / 2, I + (DT * k2i) / 2);
    const [k4g, k4i] = deriv(t + DT, G + DT * k3g, I + DT * k3i);

    G = clampGlucose(G + (DT * (k1g + 2 * k2g + 2 * k3g + k4g)) / 6);
    I = I + (DT * (k1i + 2 * k2i + 2 * k3i + k4i)) / 6;
  }

  let peakGlucose = finePoints[0].glucose;
  let timeToPeakMin = 0;
  let iAUC = 0;
  let timeAbove180Min = 0;

  for (let idx = 0; idx < finePoints.length; idx += 1) {
    const pt = finePoints[idx];
    if (pt.glucose > peakGlucose) {
      peakGlucose = pt.glucose;
      timeToPeakMin = pt.minute;
    }
    if (idx > 0) {
      const prev = finePoints[idx - 1];
      const dtMin = pt.minute - prev.minute;
      const y0 = Math.max(0, prev.glucose - Gb);
      const y1 = Math.max(0, pt.glucose - Gb);
      iAUC += 0.5 * (y0 + y1) * dtMin;
      if (prev.glucose > 180 || pt.glucose > 180) {
        if (prev.glucose > 180 && pt.glucose > 180) {
          timeAbove180Min += dtMin;
        } else {
          timeAbove180Min += dtMin * 0.5;
        }
      }
    }
  }

  return {
    points,
    finePoints,
    metrics: {
      peakGlucose: Math.round(peakGlucose * 10) / 10,
      timeToPeakMin,
      endGlucose: Math.round(finePoints[finePoints.length - 1].glucose * 10) / 10,
      iAUC: Math.round(iAUC),
      timeAbove180Min: Math.round(timeAbove180Min),
    },
  };
}

export function compareScenarios(
  baselineInput: MealScenarioInput,
  alternativeInput: MealScenarioInput,
  calibration: CalibrationParams = DEFAULT_CALIBRATION,
): ScenarioComparisonResult {
  const baseline = simulateTrajectory(baselineInput, calibration);
  const alternative = simulateTrajectory(alternativeInput, calibration);

  const assumptions: string[] = [
    'Estimated using GlycoTwin default physics ODE (zero learned residual).',
  ];

  if (baselineInput.walk?.enabled || alternativeInput.walk?.enabled) {
    assumptions.push(
      'Walking effects are hypothetical (temporary 1 + 0.5 × intensity multiplier; unvalidated individually).',
    );
  }
  if (baselineInput.split?.enabled || alternativeInput.split?.enabled) {
    assumptions.push('Split meal timing effects are hypothetical.');
  }

  return {
    baseline,
    alternative,
    deltas: {
      peakDiff: Math.round((alternative.metrics.peakGlucose - baseline.metrics.peakGlucose) * 10) / 10,
      timeToPeakDiff: alternative.metrics.timeToPeakMin - baseline.metrics.timeToPeakMin,
      iAUCDiff: alternative.metrics.iAUC - baseline.metrics.iAUC,
      timeAbove180Diff: alternative.metrics.timeAbove180Min - baseline.metrics.timeAbove180Min,
    },
    assumptions,
  };
}
