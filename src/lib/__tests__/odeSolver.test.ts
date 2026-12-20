import { describe, expect, it } from 'vitest';
import { compareScenarios, DEFAULT_CALIBRATION, simulateTrajectory } from '../odeSolver';

describe('GlycoTwin client-side ODE solver', () => {
  it('reproduces FYP Report Figure 5.1 baseline trajectory (60g carbs, Gb=95, Si=0.002, k_abs=0.1)', () => {
    const result = simulateTrajectory(
      { carbsGrams: 60 },
      { baselineGlucose: 95, insulinSensitivity: 0.002, carbAbsorptionRate: 0.1 },
    );
    expect(result.points).toHaveLength(25);
    expect(result.metrics.peakGlucose).toBeCloseTo(128.8, 0);
    expect(result.metrics.timeToPeakMin).toBeGreaterThanOrEqual(28);
    expect(result.metrics.timeToPeakMin).toBeLessThanOrEqual(32);
    expect(result.metrics.endGlucose).toBeCloseTo(100.9, 0);
  });

  it('reproduces Showcase Storyboard Biryani scenarios (96g vs 75% vs 20-min walk)', () => {
    const full = simulateTrajectory({ carbsGrams: 96 }, DEFAULT_CALIBRATION);
    expect(Math.round(full.metrics.peakGlucose)).toBe(158);
    expect(full.metrics.iAUC).toBeGreaterThanOrEqual(3790);
    expect(full.metrics.iAUC).toBeLessThanOrEqual(3830);

    const cmp75 = compareScenarios(
      { carbsGrams: 96 },
      { carbsGrams: 72 },
      DEFAULT_CALIBRATION,
    );
    expect(Math.round(cmp75.alternative.metrics.peakGlucose)).toBe(147);
    expect(Math.round(cmp75.deltas.peakDiff)).toBe(-11);

    const cmpWalk = compareScenarios(
      { carbsGrams: 96 },
      {
        carbsGrams: 96,
        walk: { enabled: true, startMin: 30, durationMin: 20, pace: 'moderate' },
      },
      DEFAULT_CALIBRATION,
    );
    expect(Math.round(cmpWalk.alternative.metrics.peakGlucose)).toBe(153);
    expect(cmpWalk.alternative.metrics.iAUC).toBeGreaterThanOrEqual(3500);
    expect(cmpWalk.alternative.metrics.iAUC).toBeLessThanOrEqual(3535);
    expect(cmpWalk.assumptions.some((a) => a.toLowerCase().includes('hypothetical'))).toBe(true);
  });

  it('enforces BR-5: identical scenarios yield zero deltas', () => {
    const cmp = compareScenarios({ carbsGrams: 54 }, { carbsGrams: 54 }, DEFAULT_CALIBRATION);
    expect(cmp.deltas.peakDiff).toBe(0);
    expect(cmp.deltas.timeToPeakDiff).toBe(0);
    expect(cmp.deltas.iAUCDiff).toBe(0);
    expect(cmp.deltas.timeAbove180Diff).toBe(0);
  });

  it('handles 0g carbs, split meals, and clamps extreme glucose within [20, 600]', () => {
    const zero = simulateTrajectory({ carbsGrams: 0 }, DEFAULT_CALIBRATION);
    expect(zero.metrics.peakGlucose).toBe(110);
    expect(zero.metrics.iAUC).toBe(0);

    const splitCmp = compareScenarios(
      { carbsGrams: 90 },
      { carbsGrams: 90, split: { enabled: true, secondPortionRatio: 0.45, delayMin: 45 } },
      DEFAULT_CALIBRATION,
    );
    expect(splitCmp.deltas.peakDiff).toBeLessThan(0);

    const extreme = simulateTrajectory({ carbsGrams: 5000 }, DEFAULT_CALIBRATION);
    expect(extreme.metrics.peakGlucose).toBeLessThanOrEqual(600);
  });
});
