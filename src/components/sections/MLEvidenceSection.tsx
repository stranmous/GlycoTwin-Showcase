import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AIREADI_SCALE_TRACK,
  DISH_VISION_TRACK,
  EXPERIMENT_REGISTRY,
  MEAL_FORECASTING_TRACK,
  MULTILINGUAL_RAG_TRACK,
  type ExperimentTrack,
} from '../../data/metrics';

type BenchmarkTab = 'meal' | 'aireadi' | 'vision' | 'rag';

const BENCHMARK_TABS: { id: BenchmarkTab; label: string }[] = [
  { id: 'meal', label: 'Glucose Prediction' },
  { id: 'aireadi', label: 'Scale & Fairness' },
  { id: 'vision', label: 'Food Recognition' },
  { id: 'rag', label: 'Bilingual Search' },
];

const REGISTRY_TRACKS: ('All' | ExperimentTrack)[] = [
  'All',
  'Meal Forecasting',
  'AI-READI Scale & Fairness',
  'Dish Vision & Portion',
  'Multilingual RAG & Safety',
  'Calibration & Pipeline',
];

const MODEL_PLAIN_LABELS: Record<string, { name: string; note: string }> = {
  gbdt_p1_stats: {
    name: 'Personalized LightGBM',
    note: 'Uses recent 48 hour personal glucose stats',
  },
  chronos2_ft_cov: {
    name: 'Chronos 2 (fine tuned with carbs)',
    note: 'Best time series foundation model tested',
  },
  gbdt_p0: {
    name: 'Global LightGBM',
    note: 'Same tree model without personal history',
  },
  chronos_bolt_ft: {
    name: 'Chronos Bolt (fine tuned)',
    note: 'Trained on glucose curves without meal carbs',
  },
  ridge: {
    name: 'Linear Regression (Ridge)',
    note: 'Simple linear baseline',
  },
  chronos2_ft: {
    name: 'Chronos 2 (fine tuned, no carbs)',
    note: 'Fine tuned without meal carb inputs',
  },
  chronos2_zs_cov: {
    name: 'Chronos 2 (zero shot with carbs)',
    note: 'Pretrained model with carb inputs only',
  },
  chronos2_zs: {
    name: 'Chronos 2 (zero shot)',
    note: 'Out of the box foundation model',
  },
  persistence: {
    name: 'Carry forward baseline',
    note: 'Predicts glucose stays flat at meal start',
  },
};

export function MLEvidenceSection() {
  const [activeTab, setActiveTab] = useState<BenchmarkTab>('meal');
  const [selectedCohortId, setSelectedCohortId] = useState<'cgmacros' | 'shanghai_t2d'>('cgmacros');
  const [fairnessView, setFairnessView] = useState<'overall' | 'byGroup'>('byGroup');
  const [registryOpen, setRegistryOpen] = useState(false);
  const [registryFilter, setRegistryFilter] = useState<'All' | ExperimentTrack>('All');
  const [registryQuery, setRegistryQuery] = useState('');

  const activeCohort =
    MEAL_FORECASTING_TRACK.cohorts.find((c) => c.id === selectedCohortId) ??
    MEAL_FORECASTING_TRACK.cohorts[0];

  const filteredRegistry = useMemo(() => {
    const q = registryQuery.trim().toLowerCase();
    return EXPERIMENT_REGISTRY.filter((entry) => {
      if (registryFilter !== 'All' && entry.track !== registryFilter) return false;
      if (!q) return true;
      return (
        entry.id.toLowerCase().includes(q) ||
        entry.method.toLowerCase().includes(q) ||
        entry.outcome.toLowerCase().includes(q)
      );
    });
  }, [registryFilter, registryQuery]);

  return (
    <section
      id="ml-evidence"
      className="section-deferred bg-[#f8f5ee] py-20 text-[#1b1917] sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Clean, direct heading for CS and engineering readers */}
        <div className="max-w-[40rem]">
          <p className="font-mono-num text-[12px] text-[#c2552d]">Model benchmarks</p>
          <h2 className="font-serif-display mt-2 text-[38px] leading-[1.06] text-[#1b1917] sm:text-[48px]">
            How the models performed
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.6] text-[#4a453e]">
            Key results across glucose forecasting, fairness testing, Pakistani food recognition, and multilingual search.
          </p>
        </div>

        {/* 4 Clean Benchmark Tabs */}
        <div className="mt-9">
          <div
            role="tablist"
            aria-label="Model benchmark categories"
            className="flex flex-wrap gap-2 border-b border-[#1b1917]/12 pb-4"
          >
            {BENCHMARK_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-5 py-2.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'text-[#f8f5ee]'
                      : 'text-[#4a453e] hover:bg-[#eae4da]/70 hover:text-[#1b1917]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="research-track-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1b1917]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Benchmark Panel */}
          <div className="mt-7 rounded-[24px] border border-[#1b1917]/10 bg-[#fffcf7] p-5 sm:p-8">
            <AnimatePresence mode="wait">
              {/* TAB 1: GLUCOSE PREDICTION */}
              {activeTab === 'meal' && (
                <motion.div
                  key="tab-meal"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#1b1917]/10 pb-5 md:flex-row md:items-end">
                    <div>
                      <h3 className="font-serif-display text-[32px] leading-tight text-[#1b1917]">
                        Predicting glucose rise after a meal
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-[14px] text-[#4a453e]">
                        Average prediction error in mg/dL (lower is better) when testing on people the model never saw during training.
                      </p>
                    </div>

                    <div className="inline-flex self-start rounded-full border border-[#1b1917]/14 bg-[#f8f5ee] p-1">
                      {MEAL_FORECASTING_TRACK.cohorts.map((cohort) => {
                        const active = cohort.id === activeCohort.id;
                        return (
                          <button
                            key={cohort.id}
                            type="button"
                            onClick={() => setSelectedCohortId(cohort.id)}
                            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                              active
                                ? 'bg-[#1b1917] text-[#f8f5ee]'
                                : 'text-[#4a453e] hover:text-[#1b1917]'
                            }`}
                          >
                            {cohort.name} ({cohort.participants} people)
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1.5 font-mono-num text-[12px] text-[#4a453e]">
                    <span>
                      Dataset: <strong className="text-[#1b1917]">{activeCohort.name}</strong>
                    </span>
                    <span>
                      Meals tested:{' '}
                      <strong className="text-[#1b1917]">
                        {activeCohort.mealWindows.toLocaleString()}
                      </strong>
                    </span>
                    <span>
                      Sensor interval: <strong className="text-[#1b1917]">{activeCohort.cadence}</strong>
                    </span>
                  </div>

                  <div className="mt-6 space-y-3.5">
                    {activeCohort.models.map((m) => {
                      const plain = MODEL_PLAIN_LABELS[m.key] ?? { name: m.name, note: m.detail };
                      const maxScale = 64;
                      const widthPct = Math.min(100, (m.riseMae / maxScale) * 100);
                      const isBest = m.tag === 'Champion';
                      const isFoundationBest = m.tag === 'TSFM Best';

                      return (
                        <div
                          key={m.key}
                          className="grid items-center gap-2 sm:grid-cols-12 sm:gap-4"
                        >
                          <div className="sm:col-span-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[13.5px] ${
                                  isBest ? 'font-semibold text-[#1b1917]' : 'text-[#35302a]'
                                }`}
                              >
                                {plain.name}
                              </span>
                              {isBest && (
                                <span className="rounded-full bg-[#f4e4dc] px-2 py-0.5 font-mono-num text-[10px] font-medium text-[#a54420]">
                                  Best overall
                                </span>
                              )}
                              {isFoundationBest && (
                                <span className="rounded-full bg-[#e6edf3] px-2 py-0.5 font-mono-num text-[10px] font-medium text-[#3d5a73]">
                                  Best large model
                                </span>
                              )}
                            </div>
                            <p className="text-[11.5px] text-[#6e685f]">{plain.note}</p>
                          </div>

                          <div className="sm:col-span-6">
                            <div className="relative h-6 w-full rounded-lg bg-[#f3ede2]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${widthPct}%` }}
                                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                                className={`h-full rounded-lg ${
                                  isBest
                                    ? 'bg-[#c2552d]'
                                    : isFoundationBest
                                      ? 'bg-[#3d5a73]'
                                      : 'bg-[#9b9387]/65'
                                }`}
                              />
                            </div>
                          </div>

                          <div className="flex items-baseline justify-between sm:col-span-2 sm:justify-end">
                            <span className="font-mono-num text-[14.5px] font-semibold text-[#1b1917]">
                              {m.riseMae.toFixed(2)}{' '}
                              <span className="text-[11px] font-normal text-[#6e685f]">mg/dL</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Plain CS Takeaway */}
                  <div className="mt-7 grid gap-4 border-t border-[#1b1917]/10 pt-5 md:grid-cols-12 md:items-center">
                    <div className="md:col-span-4">
                      <p className="font-serif-display text-[36px] leading-none text-[#c2552d]">
                        12.53 <span className="font-mono-num text-[12px] text-[#4a453e]">mg/dL</span>
                      </p>
                      <p className="mt-1 text-[12.5px] font-medium text-[#1b1917]">
                        Error drop when adding meal carbs to Chronos 2
                      </p>
                    </div>
                    <p className="text-[14px] leading-relaxed text-[#4a453e] md:col-span-8">
                      We benchmarked 10 modern time series foundation model families alongside simple tree models. Even after giving large foundation models meal carbohydrate inputs, a lightweight personalized LightGBM model still matched or beat them on both cohorts while running fast on standard CPUs.
                    </p>
                  </div>
                </motion.div>
              )}

              {/* TAB 2: SCALE & FAIRNESS */}
              {activeTab === 'aireadi' && (
                <motion.div
                  key="tab-aireadi"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#1b1917]/10 pb-5 md:flex-row md:items-end">
                    <div>
                      <h3 className="font-serif-display text-[32px] leading-tight text-[#1b1917]">
                        Large scale testing and subgroup fairness
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-[14px] text-[#4a453e]">
                        Tested on {AIREADI_SCALE_TRACK.cohort.totalSubjects.toLocaleString()} people and{' '}
                        {AIREADI_SCALE_TRACK.cohort.totalAnchors.toLocaleString()} glucose windows from the public AI READI dataset across Type 2 diabetes, prediabetes, and healthy groups.
                      </p>
                    </div>

                    <div className="inline-flex self-start rounded-full border border-[#1b1917]/14 bg-[#f8f5ee] p-1">
                      <button
                        type="button"
                        onClick={() => setFairnessView('overall')}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                          fairnessView === 'overall'
                            ? 'bg-[#1b1917] text-[#f8f5ee]'
                            : 'text-[#4a453e] hover:text-[#1b1917]'
                        }`}
                      >
                        Overall average
                      </button>
                      <button
                        type="button"
                        onClick={() => setFairnessView('byGroup')}
                        className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                          fairnessView === 'byGroup'
                            ? 'bg-[#c2552d] text-[#f8f5ee]'
                            : 'text-[#4a453e] hover:text-[#1b1917]'
                        }`}
                      >
                        By health group
                      </button>
                    </div>
                  </div>

                  {/* Interactive Fairness Visualizer */}
                  <div className="mt-6 rounded-2xl border border-[#1b1917]/10 bg-[#f8f5ee] p-5">
                    <p className="text-[14px] font-medium text-[#1b1917]">
                      {fairnessView === 'overall'
                        ? 'Looking only at the combined average makes confidence intervals appear accurate (80.2% vs 80% target).'
                        : 'Splitting results by health group uncovers a major fairness gap: intervals are much less reliable for Type 2 diabetes than for healthy users.'}
                    </p>

                    <div className="mt-5 space-y-4">
                      {AIREADI_SCALE_TRACK.exp047ConformalFairness.disparities.map((row) => {
                        const pooledPct = row.targetPct === 80 ? 80.2 : 90.0;
                        return (
                          <div
                            key={`${row.horizon}-${row.targetPct}`}
                            className="rounded-xl border border-[#1b1917]/8 bg-[#fffcf7] p-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-mono-num text-[12px] font-medium text-[#1b1917]">
                                {row.horizon} forecast · {row.targetPct}% reliability goal
                              </span>
                              <span className="font-mono-num text-[12px] font-semibold text-[#c2552d]">
                                {fairnessView === 'overall'
                                  ? `Combined average: ${pooledPct.toFixed(1)}%`
                                  : `Gap: ${row.gapPts.toFixed(1)} pts (Type 2: ${row.t2dPct}% vs Healthy: ${row.healthyPct}%)`}
                              </span>
                            </div>

                            {fairnessView === 'overall' ? (
                              <div className="mt-3">
                                <div className="relative h-5 w-full rounded-md bg-[#eae4da]">
                                  <div
                                    style={{ left: `${row.targetPct}%` }}
                                    className="absolute inset-y-0 z-10 w-[2px] bg-[#1b1917]"
                                  />
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pooledPct}%` }}
                                    transition={{ duration: 0.35 }}
                                    className="h-full rounded-md bg-[#3d5a73]"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="mt-3 space-y-2">
                                <div className="flex items-center gap-3">
                                  <span className="w-20 font-mono-num text-[11px] font-semibold text-[#a63429]">
                                    Type 2
                                  </span>
                                  <div className="relative h-4 flex-1 rounded bg-[#eae4da]">
                                    <div
                                      style={{ left: `${row.targetPct}%` }}
                                      className="absolute inset-y-0 z-10 w-[2px] bg-[#1b1917]"
                                    />
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${row.t2dPct}%` }}
                                      transition={{ duration: 0.4 }}
                                      className="h-full rounded bg-[#c2552d]"
                                    />
                                  </div>
                                  <span className="w-12 text-right font-mono-num text-[12px] font-semibold text-[#a63429]">
                                    {row.t2dPct}%
                                  </span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="w-20 font-mono-num text-[11px] font-medium text-[#3d5a73]">
                                    Healthy
                                  </span>
                                  <div className="relative h-4 flex-1 rounded bg-[#eae4da]">
                                    <div
                                      style={{ left: `${row.targetPct}%` }}
                                      className="absolute inset-y-0 z-10 w-[2px] bg-[#1b1917]"
                                    />
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${row.healthyPct}%` }}
                                      transition={{ duration: 0.4 }}
                                      className="h-full rounded bg-[#3d5a73]"
                                    />
                                  </div>
                                  <span className="w-12 text-right font-mono-num text-[12px] font-medium text-[#3d5a73]">
                                    {row.healthyPct}%
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <p className="mt-4 text-[13.5px] leading-relaxed text-[#4a453e]">
                      Takeaway: global averages hide subgroup errors. Confidence intervals in health software must be calibrated separately for each clinical group rather than pooled together.
                    </p>
                  </div>

                  {/* Simplified Personalization Improvement Table */}
                  <div className="mt-6">
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-[15px] font-semibold text-[#1b1917]">
                        Personalization helped across every group and time window
                      </h4>
                      <span className="font-mono-num text-[11.5px] text-[#6e685f]">
                        Lower error (mg/dL) is better
                      </span>
                    </div>

                    <div className="responsive-table-wrap">
                      <table className="adaptive-table w-full border-collapse text-left text-[13px]">
                        <thead>
                          <tr className="border-b border-[#1b1917]/15 font-mono-num text-[11px] text-[#6e685f]">
                            <th className="py-2.5 pr-4 font-medium">Window · Health Group</th>
                            <th className="py-2.5 px-3 font-medium">Global Model</th>
                            <th className="py-2.5 px-3 font-medium">Personalized Model</th>
                            <th className="py-2.5 px-3 font-medium">Baseline</th>
                            <th className="py-2.5 pl-3 text-right font-medium">Error Reduced</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1b1917]/8 font-mono-num">
                          {AIREADI_SCALE_TRACK.exp046Personalization.rows.map((r) => (
                            <tr key={`${r.horizon}-${r.cohort}`}>
                              <th scope="row" className="py-2.5 pr-4 font-sans font-medium text-[#1b1917]">
                                {r.horizon} · {r.cohort}
                              </th>
                              <td data-label="Global Model (mg/dL)" className="py-2.5 px-3 text-[#4a453e]">
                                {r.a0Mae.toFixed(2)}
                              </td>
                              <td data-label="Personalized (mg/dL)" className="py-2.5 px-3 font-semibold text-[#1b1917]">
                                {r.a1Mae.toFixed(2)}
                              </td>
                              <td data-label="Baseline (mg/dL)" className="py-2.5 px-3 text-[#6e685f]">
                                {r.persistenceMae.toFixed(2)}
                              </td>
                              <td
                                data-label="Error Reduced"
                                className="py-2.5 pl-3 text-right font-semibold text-[#c2552d]"
                              >
                                {Math.abs(r.delta).toFixed(2)} mg/dL better
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 3: FOOD RECOGNITION */}
              {activeTab === 'vision' && (
                <motion.div
                  key="tab-vision"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="border-b border-[#1b1917]/10 pb-5">
                    <h3 className="font-serif-display text-[32px] leading-tight text-[#1b1917]">
                      Recognizing Pakistani dishes from photos
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-[14px] text-[#4a453e]">
                      How often the right dish appears in the model&apos;s top suggestions on held out test images.
                    </p>
                  </div>

                  <div className="mt-6 grid gap-8 lg:grid-cols-2">
                    {/* 54 Pakistani Dishes */}
                    <div>
                      <p className="font-mono-num text-[11.5px] text-[#6e685f]">
                        {DISH_VISION_TRACK.poolT.images.toLocaleString()} test photos ·{' '}
                        {DISH_VISION_TRACK.poolT.classes} South Asian dishes
                      </p>
                      <h4 className="mt-1 text-[16px] font-semibold text-[#1b1917]">
                        Trained CLIP shortlist reaches 93.8% Top 5 accuracy
                      </h4>
                      <p className="mt-1 text-[13.5px] text-[#4a453e]">
                        Training a small linear classifier on frozen CLIP features boosted Top 5 accuracy by{' '}
                        <span className="font-mono-num font-semibold text-[#c2552d]">+13.6 points</span> over standard zero shot CLIP.
                      </p>

                      <div className="mt-5 space-y-4">
                        {DISH_VISION_TRACK.poolT.models.map((m) => (
                          <div key={m.name} className="space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-[13.5px] font-medium text-[#1b1917]">{m.name}</span>
                              <span className="font-mono-num text-[12px] text-[#4a453e]">
                                Top 1 <strong className="text-[#1b1917]">{m.top1}%</strong> · Top 5{' '}
                                <strong className="text-[#c2552d]">{m.top5}%</strong>
                              </span>
                            </div>
                            <div className="relative h-4 w-full overflow-hidden rounded-md bg-[#eae4da]">
                              <div
                                style={{ width: `${m.top5}%` }}
                                className={`h-full rounded-md ${
                                  m.tag === 'Lab Best' ? 'bg-[#c2552d]/35' : 'bg-[#3d5a73]/30'
                                }`}
                              />
                              <div
                                style={{ width: `${m.top1}%` }}
                                className={`absolute inset-y-0 left-0 rounded-md ${
                                  m.tag === 'Lab Best' ? 'bg-[#c2552d]' : 'bg-[#3d5a73]'
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Apples to Apples Comparison */}
                    <div className="rounded-2xl border border-[#1b1917]/10 bg-[#f8f5ee] p-5">
                      <p className="font-mono-num text-[11.5px] text-[#a63429]">
                        15 shared Pakistani dishes · {DISH_VISION_TRACK.common15Class.images} test images
                      </p>
                      <h4 className="font-serif-display mt-1 text-[28px] leading-tight text-[#1b1917]">
                        Comparing against open source models
                      </h4>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4a453e]">
                        On the exact same 15 shared dishes, our trained CLIP head scored{' '}
                        <strong className="text-[#1b1917]">73.2%</strong> Top 1 accuracy, while the open weights GlycoCare+ model reached{' '}
                        <strong className="text-[#a63429]">45.4%</strong> compared to its published 87.5% claim.
                      </p>

                      <div className="mt-4 space-y-2.5">
                        {DISH_VISION_TRACK.common15Class.models.map((m) => {
                          const isRefuted = m.tag === 'Claim Refuted';
                          return (
                            <div key={m.name} className="space-y-1">
                              <div className="flex justify-between text-[12.5px]">
                                <span
                                  className={
                                    isRefuted
                                      ? 'font-semibold text-[#a63429]'
                                      : m.tag === 'Lab Best'
                                        ? 'font-semibold text-[#1b1917]'
                                        : 'text-[#4a453e]'
                                  }
                                >
                                  {m.name}
                                </span>
                                <span className="font-mono-num">
                                  <strong>{m.top1}%</strong>{' '}
                                  <span className="text-[#6e685f]">(Top 5: {m.top5}%)</span>
                                </span>
                              </div>
                              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#e4ddd0]">
                                <div
                                  style={{ width: `${m.top1}%` }}
                                  className={`h-full rounded-full ${
                                    isRefuted
                                      ? 'bg-[#a63429]'
                                      : m.tag === 'Lab Best'
                                        ? 'bg-[#c2552d]'
                                        : 'bg-[#3d5a73]/75'
                                  }`}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 4: BILINGUAL SEARCH */}
              {activeTab === 'rag' && (
                <motion.div
                  key="tab-rag"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="border-b border-[#1b1917]/10 pb-5">
                    <h3 className="font-serif-display text-[32px] leading-tight text-[#1b1917]">
                      Speed vs accuracy in multilingual search
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-[14px] text-[#4a453e]">
                      Tested across 180 nutrition questions split equally between English, Urdu, and Roman Urdu to see how often the right guide appeared in the top 5 results and how fast it ran on CPU.
                    </p>
                  </div>

                  <div className="responsive-table-wrap mt-6">
                    <table className="adaptive-table w-full border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="border-b border-[#1b1917]/15 font-mono-num text-[11px] text-[#6e685f]">
                          <th className="py-2.5 pr-4 font-medium">Search Strategy</th>
                          <th className="py-2.5 px-2.5 font-medium">Top 5 Recall</th>
                          <th className="py-2.5 px-2.5 font-medium">EN / Urdu / Roman Urdu</th>
                          <th className="py-2.5 px-2.5 font-medium">Speed &amp; Decision</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1b1917]/8 font-mono-num">
                        {MULTILINGUAL_RAG_TRACK.models
                          .filter((m) => m.status !== 'Neutral')
                          .map((m) => (
                            <tr key={m.name}>
                              <th scope="row" className="py-3 pr-4 font-sans font-medium text-[#1b1917]">
                                {m.name}
                              </th>
                              <td data-label="Top 5 Recall" className="py-3 px-2.5 font-semibold text-[#1b1917]">
                                {m.pooledR5.toFixed(1)}%
                              </td>
                              <td data-label="EN / Urdu / Roman Urdu" className="py-3 px-2.5 text-[#4a453e]">
                                {m.enR5 !== null
                                  ? `${m.enR5.toFixed(1)}% / ${m.urR5?.toFixed(1)}% / ${m.ruR5?.toFixed(1)}%`
                                  : 'N/A'}
                              </td>
                              <td data-label="Speed & Decision" className="py-3 px-2.5">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                                    m.status === 'Shipped'
                                      ? 'bg-[#1b1917] text-[#f8f5ee]'
                                      : m.status === 'Rejected'
                                        ? 'bg-[#f7e4e2] text-[#a63429]'
                                        : 'bg-[#f4e4dc] text-[#a54420]'
                                  }`}
                                >
                                  {m.status === 'Shipped'
                                    ? 'Shipped in app'
                                    : m.status === 'Rejected'
                                      ? 'Scored lower'
                                      : `Too slow (~${m.cpuLatencySec}s CPU)`}
                                </span>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Query Level Tradeoff Breakdown */}
                  <div className="mt-6 rounded-2xl border border-[#1b1917]/10 bg-[#f8f5ee] p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[13.5px] font-medium text-[#1b1917]">
                        Why we kept the fast hybrid retriever in production
                      </p>
                      <span className="font-mono-num text-[11px] text-[#4a453e]">
                        <span className="text-[#c2552d]">■ Better (49)</span> ·{' '}
                        <span className="text-[#8e867c]">■ Same (115)</span> ·{' '}
                        <span className="text-[#a63429]">■ Worse (16)</span>
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#4a453e]">
                      The 1B neural reranker improved 49 queries but slowed responses to 19 seconds on CPU and hurt 16 queries, making the fast hybrid search the better user experience.
                    </p>
                    <div className="mt-3.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {MULTILINGUAL_RAG_TRACK.winTieLossTop20VsShipped.map((row) => (
                        <div key={row.lang} className="space-y-1.5">
                          <div className="flex justify-between text-[12px]">
                            <span className="font-medium text-[#1b1917]">{row.label}</span>
                            <span className="font-mono-num text-[#6e685f]">
                              {row.improved}/{row.same}/{row.worse}
                            </span>
                          </div>
                          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#e4ddd0]">
                            <div
                              style={{ width: `${(row.improved / row.n) * 100}%` }}
                              className="bg-[#c2552d]"
                            />
                            <div
                              style={{ width: `${(row.same / row.n) * 100}%` }}
                              className="bg-[#a69f94]"
                            />
                            <div
                              style={{ width: `${(row.worse / row.n) * 100}%` }}
                              className="bg-[#a63429]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Compact Collapsible 47 Study Index for Deep Technical Readers */}
        <div className="mt-8 rounded-[20px] border border-[#1b1917]/12 bg-[#fffcf7]">
          <button
            type="button"
            aria-expanded={registryOpen}
            onClick={() => setRegistryOpen((o) => !o)}
            className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#eae4da]/35"
          >
            <div>
              <p className="text-[15px] font-medium text-[#1b1917]">
                Browse all 47 evaluation studies
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#6e685f]">
                Optional searchable index of every offline experiment conducted during development.
              </p>
            </div>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#1b1917]/15 text-[#1b1917]">
              {registryOpen ? <ChevronUp className="h-4.5 w-4.5" /> : <ChevronDown className="h-4.5 w-4.5" />}
            </span>
          </button>

          {registryOpen && (
            <div className="border-t border-[#1b1917]/10 px-6 py-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {REGISTRY_TRACKS.map((track) => {
                    const active = registryFilter === track;
                    return (
                      <button
                        key={track}
                        type="button"
                        onClick={() => setRegistryFilter(track)}
                        className={`rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                          active
                            ? 'bg-[#1b1917] text-[#f8f5ee]'
                            : 'border border-[#1b1917]/14 bg-[#f8f5ee] text-[#4a453e] hover:text-[#1b1917]'
                        }`}
                      >
                        {track}
                      </button>
                    );
                  })}
                </div>

                <label className="relative block w-full lg:w-64">
                  <span className="visually-hidden">Search 47 experiments</span>
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6e685f]" />
                  <input
                    type="search"
                    value={registryQuery}
                    onChange={(e) => setRegistryQuery(e.target.value)}
                    placeholder="Filter ID, Chronos, Urdu..."
                    className="w-full rounded-full border border-[#1b1917]/16 bg-[#f8f5ee] py-2 pr-4 pl-9 text-[13px] text-[#1b1917] placeholder:text-[#6e685f]"
                  />
                </label>
              </div>

              <p className="mt-3 font-mono-num text-[11.5px] text-[#6e685f]">
                Showing {filteredRegistry.length} of {EXPERIMENT_REGISTRY.length} studies
              </p>

              <div className="responsive-table-wrap mt-4 max-h-[420px] overflow-y-auto">
                <table className="adaptive-table w-full border-collapse text-left text-[13px]">
                  <thead className="sticky top-0 bg-[#fffcf7]">
                    <tr className="border-b border-[#1b1917]/14 font-mono-num text-[11px] text-[#6e685f]">
                      <th className="py-2 pr-4 font-medium">ID</th>
                      <th className="py-2 px-3 font-medium">Track</th>
                      <th className="py-2 px-3 font-medium">What was tested</th>
                      <th className="py-2 pl-3 font-medium">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1b1917]/8">
                    {filteredRegistry.map((entry) => (
                      <tr key={entry.id}>
                        <th
                          scope="row"
                          className="py-2.5 pr-4 align-top font-mono-num text-[12px] font-semibold whitespace-nowrap text-[#c2552d]"
                        >
                          {entry.id}
                        </th>
                        <td
                          data-label="Track"
                          className="py-2.5 px-3 align-top font-mono-num text-[11.5px] text-[#6e685f]"
                        >
                          {entry.track}
                        </td>
                        <td data-label="Tested" className="py-2.5 px-3 align-top font-medium text-[#1b1917]">
                          {entry.method}
                        </td>
                        <td data-label="Result" className="py-2.5 pl-3 align-top text-[#4a453e]">
                          {entry.outcome}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
