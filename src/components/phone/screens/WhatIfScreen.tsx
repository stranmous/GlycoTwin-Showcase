import { useMemo, useState } from 'react';
import { Info, Settings } from 'lucide-react';
import { SWAP_DISH_OPTIONS } from '../../../data/simulatorSeed';
import {
  compareScenarios,
  DEFAULT_CALIBRATION,
  type MealScenarioInput,
} from '../../../lib/odeSolver';
import { type WhatIfMode, useSimulator } from '../SimulatorContext';

const MODES: { id: WhatIfMode; label: string }[] = [
  { id: 'portion', label: 'Portion' },
  { id: 'carbs', label: 'Carbs' },
  { id: 'swap', label: 'Swap meal' },
  { id: 'split', label: 'Split meal' },
  { id: 'composition', label: 'Composition' },
  { id: 'walk', label: 'Walk' },
];

export function WhatIfScreen() {
  const { darkMode, meals, whatIf, setWhatIf, setOverlay } = useSimulator();
  const [mealPickerOpen, setMealPickerOpen] = useState(false);

  const selectedMeal = meals.find((m) => m.id === whatIf.mealId) ?? meals[0];

  const comparison = useMemo(() => {
    const baseInput: MealScenarioInput = {
      carbsGrams: selectedMeal.carbs,
    };

    let altCarbs = selectedMeal.carbs;
    if (whatIf.mode === 'portion') {
      altCarbs = Math.round((selectedMeal.carbs * whatIf.portionPercent) / 100);
    } else if (whatIf.mode === 'carbs') {
      altCarbs = whatIf.customCarbs;
    } else if (whatIf.mode === 'swap') {
      const swap = SWAP_DISH_OPTIONS.find((s) => s.id === whatIf.swapMealId) ?? SWAP_DISH_OPTIONS[0];
      altCarbs = swap.carbsGrams;
    }

    const altInput: MealScenarioInput = {
      carbsGrams: altCarbs,
      split:
        whatIf.mode === 'split' && whatIf.splitEnabled
          ? { enabled: true, secondPortionRatio: 0.45, delayMin: whatIf.splitDelayMin }
          : undefined,
      walk:
        whatIf.mode === 'walk' && whatIf.walkEnabled
          ? {
              enabled: true,
              startMin: whatIf.walkStartMin,
              durationMin: whatIf.walkDurationMin,
              pace: whatIf.walkPace,
            }
          : undefined,
    };

    return compareScenarios(baseInput, altInput, DEFAULT_CALIBRATION);
  }, [selectedMeal, whatIf]);

  // SVG chart bounds
  const W = 280;
  const H = 132;
  const padL = 32;
  const padR = 10;
  const padT = 12;
  const padB = 22;

  const allValues = [
    ...comparison.baseline.finePoints.map((p) => p.glucose),
    ...comparison.alternative.finePoints.map((p) => p.glucose),
  ];
  const minY = Math.max(70, Math.floor((Math.min(...allValues) - 10) / 10) * 10);
  const maxY = Math.max(minY + 40, Math.ceil((Math.max(...allValues) + 12) / 10) * 10);

  const xPos = (min: number) => padL + (min / 120) * (W - padL - padR);
  const yPos = (g: number) => padT + ((maxY - g) / (maxY - minY)) * (H - padT - padB);

  const toPath = (pts: { minute: number; glucose: number }[]) =>
    pts
      .filter((_, i) => i % 2 === 0 || i === pts.length - 1)
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(p.minute).toFixed(1)} ${yPos(p.glucose).toFixed(1)}`)
      .join(' ');

  const basePath = toPath(comparison.baseline.finePoints);
  const altPath = toPath(comparison.alternative.finePoints);

  const peakDiffRounded = Math.round(comparison.deltas.peakDiff);
  const headlineText =
    peakDiffRounded < 0
      ? `Estimated peak ${Math.abs(peakDiffRounded)} mg/dL lower`
      : peakDiffRounded > 0
        ? `Estimated peak ${peakDiffRounded} mg/dL higher`
        : 'Same estimated peak';

  const yTicks = [minY, Math.round((minY + maxY) / 2), maxY];

  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2 pb-2.5">
        <h3 className={`text-[21px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          What if...
        </h3>
        <button
          type="button"
          aria-label="Open app settings"
          onClick={() => setOverlay('settings')}
          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
            darkMode
              ? 'border-white/12 bg-[#1f2925] text-[#d5e2dc]'
              : 'border-[#14231d]/10 bg-white text-[#293d35]'
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>

      {/* Live ODE Dual-Curve Comparison Card */}
      <div
        className={`rounded-2xl border p-3.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className={`text-[13px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
              Estimated glucose response
            </p>
            <p
              className={`mt-0.5 text-[12px] font-medium ${
                peakDiffRounded < 0
                  ? darkMode
                    ? 'text-[#4ce0a8]'
                    : 'text-[#0b6b58]'
                  : peakDiffRounded > 0
                    ? darkMode
                      ? 'text-[#e6a84c]'
                      : 'text-[#a66212]'
                    : darkMode
                      ? 'text-[#a5bfb4]'
                      : 'text-[#41554d]'
              }`}
            >
              {headlineText}
            </p>
          </div>
          <span
            title="Live client-side RK4 glucose-insulin ODE"
            className="rounded-full p-1 opacity-70"
            aria-hidden="true"
          >
            <Info className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </div>

        <p className={`mt-1 text-[10px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
          Glucose (mg/dL) · starting baseline {DEFAULT_CALIBRATION.baselineGlucose} mg/dL
        </p>

        {/* Dual-curve SVG */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-1 h-[132px] w-full"
          role="img"
          aria-label={`Glucose comparison chart. ${headlineText}.`}
        >
          {/* Walk active window shading */}
          {whatIf.mode === 'walk' && whatIf.walkEnabled && (
            <rect
              x={xPos(whatIf.walkStartMin)}
              y={padT}
              width={Math.max(4, xPos(Math.min(120, whatIf.walkStartMin + whatIf.walkDurationMin)) - xPos(whatIf.walkStartMin))}
              height={H - padT - padB}
              fill={darkMode ? 'rgba(76, 224, 168, 0.12)' : 'rgba(11, 107, 88, 0.09)'}
            />
          )}

          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={padL}
                x2={W - padR}
                y1={yPos(tick)}
                y2={yPos(tick)}
                stroke={darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(20,35,29,0.10)'}
              />
              <text
                x={padL - 5}
                y={yPos(tick) + 3}
                textAnchor="end"
                fontSize="8.5"
                className="font-mono-num"
                fill={darkMode ? '#8ea49b' : '#5d6f67'}
              >
                {tick}
              </text>
            </g>
          ))}

          {[0, 30, 60, 90, 120].map((m) => (
            <text
              key={m}
              x={xPos(m)}
              y={H - 5}
              textAnchor="middle"
              fontSize="8.5"
              className="font-mono-num"
              fill={darkMode ? '#8ea49b' : '#5d6f67'}
            >
              {m}
            </text>
          ))}

          {/* Baseline dashed curve */}
          <path
            d={basePath}
            fill="none"
            stroke={darkMode ? '#8ea49b' : '#737d6b'}
            strokeWidth="2"
            strokeDasharray="4 3"
          />

          {/* Alternative solid curve */}
          <path
            d={altPath}
            fill="none"
            stroke={darkMode ? '#4ce0a8' : '#0b6b58'}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>

        {/* Legend peak & iAUC comparison tiles */}
        <div className="mt-1 grid grid-cols-2 gap-2">
          <div
            className={`rounded-xl px-2.5 py-2 ${darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'}`}
          >
            <div className="flex items-center gap-1.5 text-[10.5px] opacity-75">
              <span className="inline-block w-3 border-t-2 border-dashed border-[#737d6b]" />
              <span>Original meal</span>
            </div>
            <div className="font-mono-num mt-0.5 text-[13px] font-semibold">
              {Math.round(comparison.baseline.metrics.peakGlucose)} mg/dL peak
            </div>
            <div className="font-mono-num text-[10px] opacity-65">
              iAUC {comparison.baseline.metrics.iAUC} · {comparison.baseline.metrics.timeToPeakMin}m
            </div>
          </div>

          <div
            className={`rounded-xl px-2.5 py-2 ${
              darkMode ? 'bg-[#152d25]' : 'bg-[#eaf6f0]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-[10.5px] opacity-80">
              <span
                className="inline-block h-0.5 w-3 rounded"
                style={{ backgroundColor: darkMode ? '#4ce0a8' : '#0b6b58' }}
              />
              <span>What-if scenario</span>
            </div>
            <div className="font-mono-num mt-0.5 text-[13px] font-semibold">
              {Math.round(comparison.alternative.metrics.peakGlucose)} mg/dL peak
            </div>
            <div className="font-mono-num text-[10px] opacity-75">
              iAUC {comparison.alternative.metrics.iAUC} · {comparison.alternative.metrics.timeToPeakMin}m
            </div>
          </div>
        </div>

        {(whatIf.mode === 'walk' && whatIf.walkEnabled) && (
          <p className={`mt-2 text-[10.5px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
            Walking effects are hypothetical (temporary 1 + 0.5 × intensity multiplier).
          </p>
        )}
        {(whatIf.mode === 'split' && whatIf.splitEnabled) && (
          <p className={`mt-2 text-[10.5px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
            Split meal timing effects are hypothetical.
          </p>
        )}
      </div>

      {/* Selected Starting Meal Bar */}
      <div
        className={`mt-3 rounded-2xl border p-2.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <div className="flex items-center gap-2.5">
          {selectedMeal.imagePath && (
            <img
              src={selectedMeal.imagePath}
              alt={selectedMeal.name}
              width={40}
              height={40}
              className="h-10 w-10 rounded-lg object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold">{selectedMeal.name}</p>
            <p className={`font-mono-num text-[11px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
              {selectedMeal.carbs} g carbs
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMealPickerOpen((o) => !o)}
            className={`text-[12px] font-medium underline underline-offset-2 ${
              darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
            }`}
          >
            {mealPickerOpen ? 'Done' : 'Change'}
          </button>
        </div>

        {mealPickerOpen && (
          <div
            className={`mt-2.5 space-y-1 border-t pt-2 ${
              darkMode ? 'border-white/10' : 'border-black/8'
            }`}
          >
            {meals.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setWhatIf((prev) => ({
                    ...prev,
                    mealId: m.id,
                    customCarbs: Math.round(m.carbs * 0.75),
                  }));
                  setMealPickerOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] ${
                  m.id === selectedMeal.id
                    ? darkMode
                      ? 'bg-[#17362b] text-[#4ce0a8]'
                      : 'bg-[#dff2ea] text-[#082920]'
                    : darkMode
                      ? 'hover:bg-white/5'
                      : 'hover:bg-black/5'
                }`}
              >
                <span className="truncate">{m.name}</span>
                <span className="font-mono-num text-[11px] opacity-75">{m.carbs} g</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2x3 Mode Selector + Live Controls */}
      <div
        className={`mt-3 rounded-2xl border p-3.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <div role="tablist" aria-label="What-if scenario mode" className="grid grid-cols-3 gap-1.5">
          {MODES.map((m) => {
            const active = whatIf.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setWhatIf((prev) => ({
                    ...prev,
                    mode: m.id,
                    walkEnabled: m.id === 'walk' ? true : prev.walkEnabled,
                    splitEnabled: m.id === 'split' ? true : prev.splitEnabled,
                  }))
                }
                className={`rounded-xl py-2 text-[11.5px] font-medium transition-colors duration-150 ${
                  active
                    ? 'bg-[#0b6b58] text-white'
                    : darkMode
                      ? 'bg-[#141a18] text-[#c7d6d0] hover:bg-[#222d29]'
                      : 'bg-[#f6efe6] text-[#293d35] hover:bg-[#ece2d4]'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Mode-specific controls */}
        <div className="mt-3.5">
          {whatIf.mode === 'portion' && (
            <div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="opacity-80">Portion size</span>
                <span className={`font-mono-num font-semibold ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
                  {whatIf.portionPercent}%
                </span>
              </div>
              <input
                aria-label="Portion size percentage"
                type="range"
                min={50}
                max={150}
                step={5}
                value={whatIf.portionPercent}
                onChange={(e) =>
                  setWhatIf((prev) => ({ ...prev, portionPercent: Number(e.target.value) }))
                }
                className={`glyco-slider mt-2.5 ${darkMode ? 'glyco-slider-dark' : ''}`}
              />
              <p className="mt-2 font-mono-num text-[11.5px] opacity-75">
                About {Math.round((selectedMeal.carbs * whatIf.portionPercent) / 100)} g carbs
              </p>
            </div>
          )}

          {whatIf.mode === 'carbs' && (
            <div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="opacity-80">Alternative carbohydrates</span>
                <span className={`font-mono-num font-semibold ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
                  {whatIf.customCarbs} g
                </span>
              </div>
              <input
                aria-label="Alternative carbohydrate grams"
                type="range"
                min={15}
                max={140}
                step={2}
                value={whatIf.customCarbs}
                onChange={(e) =>
                  setWhatIf((prev) => ({ ...prev, customCarbs: Number(e.target.value) }))
                }
                className={`glyco-slider mt-2.5 ${darkMode ? 'glyco-slider-dark' : ''}`}
              />
              <p className="mt-2 font-mono-num text-[11px] opacity-75">
                Baseline: {selectedMeal.carbs} g · Delta:{' '}
                {whatIf.customCarbs - selectedMeal.carbs >= 0 ? '+' : ''}
                {whatIf.customCarbs - selectedMeal.carbs} g
              </p>
            </div>
          )}

          {whatIf.mode === 'swap' && (
            <div className="space-y-1.5">
              <p className="text-[11.5px] opacity-75">Compare against another familiar meal:</p>
              {SWAP_DISH_OPTIONS.map((opt) => {
                const active = whatIf.swapMealId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setWhatIf((prev) => ({ ...prev, swapMealId: opt.id }))}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[11.5px] ${
                      active
                        ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                        : darkMode
                          ? 'border-white/10 bg-[#141a18] text-[#dce6e1]'
                          : 'border-[#14231d]/10 bg-[#faf7f2] text-[#14231d]'
                    }`}
                  >
                    <span>{opt.name}</span>
                    <span className="font-mono-num">{opt.carbsGrams} g</span>
                  </button>
                );
              })}
            </div>
          )}

          {whatIf.mode === 'split' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWhatIf((prev) => ({ ...prev, splitEnabled: false }))}
                  className={`rounded-xl border py-2 text-[12px] font-medium ${
                    !whatIf.splitEnabled
                      ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                      : darkMode
                        ? 'border-white/12 text-[#c7d6d0]'
                        : 'border-[#14231d]/15 text-[#293d35]'
                  }`}
                >
                  All now
                </button>
                <button
                  type="button"
                  onClick={() => setWhatIf((prev) => ({ ...prev, splitEnabled: true }))}
                  className={`rounded-xl border py-2 text-[12px] font-medium ${
                    whatIf.splitEnabled
                      ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                      : darkMode
                        ? 'border-white/12 text-[#c7d6d0]'
                        : 'border-[#14231d]/15 text-[#293d35]'
                  }`}
                >
                  Split meal (55 / 45)
                </button>
              </div>
              {whatIf.splitEnabled && (
                <div>
                  <div className="flex justify-between text-[11.5px]">
                    <span className="opacity-80">Second half eaten after</span>
                    <span className="font-mono-num font-semibold">{whatIf.splitDelayMin} min</span>
                  </div>
                  <input
                    aria-label="Second portion delay minutes"
                    type="range"
                    min={20}
                    max={75}
                    step={5}
                    value={whatIf.splitDelayMin}
                    onChange={(e) =>
                      setWhatIf((prev) => ({ ...prev, splitDelayMin: Number(e.target.value) }))
                    }
                    className={`glyco-slider mt-2 ${darkMode ? 'glyco-slider-dark' : ''}`}
                  />
                </div>
              )}
            </div>
          )}

          {whatIf.mode === 'composition' && (
            <div
              className={`rounded-xl p-3 text-[11.5px] leading-relaxed ${
                darkMode ? 'bg-[#141a18] text-[#b4ccc2]' : 'bg-[#faf7f2] text-[#41554d]'
              }`}
            >
              <p className={`font-medium ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
                Recorded nutrition vs. ODE scope (LI-1)
              </p>
              <p className="mt-1">
                {selectedMeal.name}: <span className="font-mono-num">{selectedMeal.carbs} g</span> carbs ·{' '}
                <span className="font-mono-num">{selectedMeal.protein} g</span> protein ·{' '}
                <span className="font-mono-num">{selectedMeal.fat} g</span> fat ·{' '}
                <span className="font-mono-num">{selectedMeal.fiber} g</span> fiber.
              </p>
              <p className="mt-1.5 text-[11px] opacity-85">
                GlycoTwin compares protein, fat, and fiber as recorded nutrition, while keeping independent non-carb glycemic effects explicitly outside the default ODE.
              </p>
            </div>
          )}

          {whatIf.mode === 'walk' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWhatIf((prev) => ({ ...prev, walkEnabled: false }))}
                  className={`rounded-xl border py-1.5 text-[12px] font-medium ${
                    !whatIf.walkEnabled
                      ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                      : darkMode
                        ? 'border-white/12 text-[#c7d6d0]'
                        : 'border-[#14231d]/15 text-[#293d35]'
                  }`}
                >
                  Off
                </button>
                <button
                  type="button"
                  onClick={() => setWhatIf((prev) => ({ ...prev, walkEnabled: true }))}
                  className={`rounded-xl border py-1.5 text-[12px] font-medium ${
                    whatIf.walkEnabled
                      ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                      : darkMode
                        ? 'border-white/12 text-[#c7d6d0]'
                        : 'border-[#14231d]/15 text-[#293d35]'
                  }`}
                >
                  Add a walk
                </button>
              </div>

              {whatIf.walkEnabled && (
                <>
                  <div>
                    <div className="flex justify-between text-[11.5px]">
                      <span className="opacity-80">Walk starts after meal</span>
                      <span className="font-mono-num font-semibold">{whatIf.walkStartMin} min</span>
                    </div>
                    <input
                      aria-label="Walk start time after meal"
                      type="range"
                      min={0}
                      max={60}
                      step={5}
                      value={whatIf.walkStartMin}
                      onChange={(e) =>
                        setWhatIf((prev) => ({ ...prev, walkStartMin: Number(e.target.value) }))
                      }
                      className={`glyco-slider mt-2 ${darkMode ? 'glyco-slider-dark' : ''}`}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11.5px]">
                      <span className="opacity-80">Walk duration</span>
                      <span className="font-mono-num font-semibold">{whatIf.walkDurationMin} min</span>
                    </div>
                    <input
                      aria-label="Walk duration in minutes"
                      type="range"
                      min={10}
                      max={60}
                      step={5}
                      value={whatIf.walkDurationMin}
                      onChange={(e) =>
                        setWhatIf((prev) => ({ ...prev, walkDurationMin: Number(e.target.value) }))
                      }
                      className={`glyco-slider mt-2 ${darkMode ? 'glyco-slider-dark' : ''}`}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setWhatIf((prev) => ({ ...prev, walkPace: 'easy' }))}
                      className={`rounded-xl border py-1.5 text-[11.5px] font-medium ${
                        whatIf.walkPace === 'easy'
                          ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                          : darkMode
                            ? 'border-white/12 text-[#c7d6d0]'
                            : 'border-[#14231d]/15 text-[#293d35]'
                      }`}
                    >
                      Easy pace
                    </button>
                    <button
                      type="button"
                      onClick={() => setWhatIf((prev) => ({ ...prev, walkPace: 'moderate' }))}
                      className={`rounded-xl border py-1.5 text-[11.5px] font-medium ${
                        whatIf.walkPace === 'moderate'
                          ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                          : darkMode
                            ? 'border-white/12 text-[#c7d6d0]'
                            : 'border-[#14231d]/15 text-[#293d35]'
                      }`}
                    >
                      Moderate pace
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
