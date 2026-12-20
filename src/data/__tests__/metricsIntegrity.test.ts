import { describe, expect, it } from 'vitest';
import {
  AIREADI_SCALE_TRACK,
  DISH_VISION_TRACK,
  EXPERIMENT_REGISTRY,
  FAILURE_ANALYSES,
  MEAL_FORECASTING_TRACK,
  MULTILINGUAL_RAG_TRACK,
  PROJECT_BOUNDARY,
} from '../metrics';

describe('glycotwin-eval verified metrics integrity', () => {
  it('preserves exact CGMacros and Shanghai T2D LOPO champion figures', () => {
    const cgmacros = MEAL_FORECASTING_TRACK.cohorts.find((c) => c.id === 'cgmacros');
    const shanghai = MEAL_FORECASTING_TRACK.cohorts.find((c) => c.id === 'shanghai_t2d');

    expect(cgmacros?.participants).toBe(45);
    expect(cgmacros?.mealWindows).toBe(1132);
    expect(cgmacros?.models[0].riseMae).toBe(30.17);
    expect(cgmacros?.models[1].riseMae).toBe(31.95);

    expect(shanghai?.participants).toBe(102);
    expect(shanghai?.mealWindows).toBe(2324);
    expect(shanghai?.models[0].riseMae).toBe(30.92);
    expect(shanghai?.models[1].riseMae).toBe(33.75);
    expect(MEAL_FORECASTING_TRACK.tsfmConclusion.familiesBenchmarked).toBe(10);
    expect(MEAL_FORECASTING_TRACK.tsfmConclusion.cgmacrosFtCovDeltaVsFt).toBe(-12.53);
  });

  it('preserves exact AI-READI scale counts and EXP-047 conformal fairness disparities', () => {
    expect(AIREADI_SCALE_TRACK.cohort.totalSubjects).toBe(3925);
    expect(AIREADI_SCALE_TRACK.cohort.totalAnchors).toBe(708058);
    expect(AIREADI_SCALE_TRACK.exp046Personalization.rows).toHaveLength(9);

    const h120_80 = AIREADI_SCALE_TRACK.exp047ConformalFairness.disparities.find(
      (d) => d.horizon === '+120 min' && d.targetPct === 80,
    );
    expect(h120_80?.t2dPct).toBe(72.3);
    expect(h120_80?.healthyPct).toBe(88.7);
    expect(h120_80?.gapPts).toBe(16.4);
    expect(AIREADI_SCALE_TRACK.exp047ConformalFairness.cellsOutside5Pts).toBe('6/24');
  });

  it('preserves exact Track B dish vision, GlycoCare+ audit, and Track C RAG numbers', () => {
    expect(DISH_VISION_TRACK.poolT.images).toBe(1466);
    expect(DISH_VISION_TRACK.poolT.models[0].top5).toBe(93.8);
    expect(DISH_VISION_TRACK.common15Class.glycocareClaimRefuted.claimedAccuracyPct).toBe(87.5);
    expect(DISH_VISION_TRACK.common15Class.glycocareClaimRefuted.observed15ClassTop1Pct).toBe(45.4);

    expect(MULTILINGUAL_RAG_TRACK.benchmark.questionsTotal).toBe(180);
    const nemotronTop20 = MULTILINGUAL_RAG_TRACK.models[0];
    const shipped = MULTILINGUAL_RAG_TRACK.models.find((m) => m.status === 'Shipped');
    expect(nemotronTop20.pooledR5).toBe(60.39);
    expect(nemotronTop20.cpuLatencySec).toBe(19.0);
    expect(shipped?.pooledR5).toBe(54.62);
  });

  it('contains all 47 unique EXP-001..EXP-047 studies and all 5 failure gates', () => {
    expect(PROJECT_BOUNDARY.offlineLab.experimentCount).toBe(47);
    expect(EXPERIMENT_REGISTRY).toHaveLength(47);
    const ids = new Set(EXPERIMENT_REGISTRY.map((e) => e.id));
    expect(ids.size).toBe(47);
    expect(EXPERIMENT_REGISTRY[0].id).toBe('EXP-001');
    expect(EXPERIMENT_REGISTRY[46].id).toBe('EXP-047');
    expect(FAILURE_ANALYSES).toHaveLength(5);
  });
});
