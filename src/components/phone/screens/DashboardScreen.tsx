import { useState } from 'react';
import { Activity, ChevronRight, Flame, Settings, Utensils, Wheat, Beef, Droplets, Leaf, X } from 'lucide-react';
import { useSimulator } from '../SimulatorContext';

function MacroRing({
  label,
  value,
  target,
  unit,
  strokeColor,
  trackColor,
  icon: Icon,
  darkMode,
  prefix = '',
}: {
  label: string;
  value: number;
  target: number;
  unit: string;
  strokeColor: string;
  trackColor: string;
  icon: typeof Wheat;
  darkMode: boolean;
  prefix?: string;
}) {
  const pct = Math.min(1, value / Math.max(1, target));
  const r = 17;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div
      className={`flex flex-col items-center rounded-xl border px-1.5 py-2.5 text-center ${
        darkMode
          ? 'border-white/8 bg-[#1a221f]'
          : 'border-[#14231d]/8 bg-[#faf7f2]'
      }`}
    >
      <div className="relative flex h-11 w-11 items-center justify-center">
        <svg viewBox="0 0 42 42" className="h-11 w-11 -rotate-90" aria-hidden="true">
          <circle cx="21" cy="21" r={r} fill="none" stroke={trackColor} strokeWidth="3.2" />
          <circle
            cx="21"
            cy="21"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="3.2"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <Icon className="absolute h-3.5 w-3.5" style={{ color: strokeColor }} strokeWidth={1.7} />
      </div>
      <span className={`mt-1.5 text-[11px] font-medium ${darkMode ? 'text-[#e3ebe7]' : 'text-[#14231d]'}`}>
        {label}
      </span>
      <span className={`font-mono-num text-[11px] font-semibold ${darkMode ? 'text-white' : 'text-[#14231d]'}`}>
        {prefix}
        {Math.round(value * 10) / 10} {unit}
      </span>
      <span className={`font-mono-num text-[9.5px] ${darkMode ? 'text-[#8ba097]' : 'text-[#5d6f67]'}`}>
        of {target} {unit}
      </span>
    </div>
  );
}

export function DashboardScreen() {
  const {
    darkMode,
    latestGlucose,
    logGlucoseReading,
    meals,
    targets,
    setActiveTab,
    setOverlay,
    openMealDetail,
  } = useSimulator();

  const [logModalOpen, setLogModalOpen] = useState(false);
  const [glucoseInput, setGlucoseInput] = useState(String(latestGlucose.mgDl));
  const [inputError, setInputError] = useState('');

  const totals = meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      carbs: acc.carbs + m.carbs,
      protein: acc.protein + m.protein,
      fat: acc.fat + m.fat,
      fiber: acc.fiber + (m.fiber ?? 0),
      hasIncomplete: acc.hasIncomplete || Boolean(m.hasMissingData) || m.fiber === null,
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0, fiber: 0, hasIncomplete: false },
  );

  const kcalPct = Math.min(1, totals.calories / Math.max(1, targets.calories));
  const ringR = 54;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc * (1 - kcalPct);
  const latestMeal = meals[0];

  const submitReading = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(glucoseInput);
    if (!Number.isFinite(num) || num < 20 || num > 600) {
      setInputError('Enter a valid glucose value between 20 and 600 mg/dL.');
      return;
    }
    logGlucoseReading(num);
    setInputError('');
    setLogModalOpen(false);
  };

  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-4">
      {/* App top header */}
      <div className="flex items-center justify-between pt-2 pb-3">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 28 20" className="h-4 w-6" aria-hidden="true">
            <path
              d="M2 11c4.5 0 6.5-6 12-6s7.5 6 12 6"
              fill="none"
              stroke={darkMode ? '#4ce0a8' : '#0b6b58'}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M2 16c4.5 0 6.5-4.5 12-4.5s7.5 4.5 12 4.5"
              fill="none"
              stroke={darkMode ? '#a8ead0' : '#0b6b58'}
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.72"
            />
          </svg>
          <span className={`text-[15px] font-medium ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
            GlycoTwin
          </span>
        </div>

        <button
          type="button"
          aria-label="Open app settings"
          onClick={() => setOverlay('settings')}
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 ${
            darkMode
              ? 'border-white/12 bg-[#1f2925] text-[#d5e2dc] hover:bg-[#27352f]'
              : 'border-[#14231d]/10 bg-white text-[#293d35] hover:bg-[#f3ece1]'
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>

      {/* Page heading */}
      <div className="mb-3">
        <h3 className={`text-[22px] font-semibold leading-tight ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          Dashboard
        </h3>
        <p className={`mt-0.5 text-[12px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
          Tuesday, 8 December
        </p>
      </div>

      {/* Latest recorded glucose dark forest card */}
      <div className="rounded-2xl bg-[#0c2f25] p-4 text-[#faf7f2]">
        <div className="flex items-start justify-between">
          <span className="text-[12px] font-medium text-[#b8cfc5]">Latest recorded glucose</span>
          <Activity className="h-4 w-4 text-[#8be4bf]" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <div className="font-mono-num mt-1.5 text-[30px] font-semibold leading-none tracking-tight">
          {latestGlucose.mgDl} <span className="text-[20px] font-medium text-[#d4e5de]">mg/dL</span>
        </div>
        <p className="mt-1.5 text-[11.5px] text-[#a5bfb4]">
          {latestGlucose.timeLabel} · {latestGlucose.source}
        </p>
        <div className="mt-3.5 flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setGlucoseInput(String(latestGlucose.mgDl));
              setInputError('');
              setLogModalOpen(true);
            }}
            className="rounded-xl bg-[#d2eedf] px-3.5 py-2 text-[12px] font-medium text-[#082920] transition-colors duration-150 hover:bg-[#e1f5ea]"
          >
            Log a reading
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className="text-[12px] font-medium text-[#faf7f2] underline underline-offset-4 hover:text-[#4ce0a8]"
          >
            View Insights
          </button>
        </div>
      </div>

      {/* Today's nutrition card */}
      <div
        className={`mt-3.5 rounded-2xl border p-3.5 ${
          darkMode
            ? 'border-white/10 bg-[#1b2220]'
            : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <h4 className={`text-[15px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          Today&apos;s nutrition
        </h4>

        {/* Dark calorie ring box */}
        <div className="mt-2.5 flex flex-col items-center rounded-xl bg-[#13382c] px-4 py-4 text-[#faf7f2]">
          <div className="relative flex h-[132px] w-[132px] items-center justify-center">
            <svg viewBox="0 0 128 128" className="h-[132px] w-[132px] -rotate-90" aria-hidden="true">
              <circle cx="64" cy="64" r={ringR} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="8" />
              <circle
                cx="64"
                cy="64"
                r={ringR}
                fill="none"
                stroke="#9ee6a9"
                strokeWidth="8"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center text-center">
              <Flame className="mb-1 h-4 w-4 text-[#a7ea9e]" strokeWidth={1.6} aria-hidden="true" />
              <span className="font-mono-num text-[21px] font-semibold leading-none">
                {totals.hasIncomplete ? '≥' : ''}
                {Math.round(totals.calories).toLocaleString()}
              </span>
              <span className="mt-1 text-[10.5px] font-medium text-[#d4e5de]">kcal logged</span>
              <span className="font-mono-num text-[10px] text-[#9ebbb0]">
                of {targets.calories.toLocaleString()} kcal
              </span>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-[#b4ccc2]">
            Meals logged today · <span className="font-mono-num">{meals.length}</span>
          </p>
        </div>

        {/* 4 macro rings */}
        <div className="mt-2.5 grid grid-cols-4 gap-1.5">
          <MacroRing
            label="Carbs"
            value={totals.carbs}
            target={targets.carbs}
            unit="g"
            strokeColor="#c78b3b"
            trackColor={darkMode ? '#332d23' : '#eee3d2'}
            icon={Wheat}
            darkMode={darkMode}
          />
          <MacroRing
            label="Protein"
            value={totals.protein}
            target={targets.protein}
            unit="g"
            strokeColor="#5c84b2"
            trackColor={darkMode ? '#222d38' : '#dde6f0'}
            icon={Beef}
            darkMode={darkMode}
            prefix={totals.hasIncomplete ? '≥' : ''}
          />
          <MacroRing
            label="Fat"
            value={totals.fat}
            target={targets.fat}
            unit="g"
            strokeColor="#b87166"
            trackColor={darkMode ? '#342725' : '#efdcd9'}
            icon={Droplets}
            darkMode={darkMode}
            prefix={totals.hasIncomplete ? '≥' : ''}
          />
          <MacroRing
            label="Fiber"
            value={totals.fiber}
            target={targets.fiber}
            unit="g"
            strokeColor="#5b9b73"
            trackColor={darkMode ? '#223328' : '#dcece2'}
            icon={Leaf}
            darkMode={darkMode}
            prefix={totals.hasIncomplete ? '≥' : ''}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px]">
          <span className={darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}>
            {totals.hasIncomplete ? 'Some meals have missing nutrition data' : 'All logged meal fields present'}
          </span>
          <button
            type="button"
            onClick={() => setActiveTab('scan')}
            className={`font-medium underline underline-offset-2 ${
              darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
            }`}
          >
            Log a meal
          </button>
        </div>
      </div>

      {/* Latest meal photo card */}
      {latestMeal && (
        <div className="mt-3.5">
          <h4 className={`mb-2 text-[14px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
            Latest meal
          </h4>
          <button
            type="button"
            onClick={() => openMealDetail(latestMeal.id)}
            className={`w-full overflow-hidden rounded-2xl border text-left transition-colors duration-150 ${
              darkMode
                ? 'border-white/10 bg-[#1b2220] hover:bg-[#222b28]'
                : 'border-[#14231d]/8 bg-white hover:bg-[#f7f2ea]'
            }`}
          >
            {latestMeal.imagePath && (
              <img
                src={latestMeal.imagePath}
                alt={latestMeal.name}
                width={320}
                height={140}
                className="h-28 w-full object-cover"
              />
            )}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <span className={`text-[14px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
                  {latestMeal.name}
                </span>
                <span className={`font-mono-num text-[12px] font-medium ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
                  {latestMeal.carbs} g carbs
                </span>
              </div>
              <p className={`mt-0.5 text-[11.5px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
                {latestMeal.timeLabel} · {latestMeal.portionLabel}
              </p>
              <span
                className={`mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium ${
                  darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
                }`}
              >
                View meal details
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Recent meals list */}
      <div className="mt-3.5">
        <h4 className={`mb-2 text-[14px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          Recent meals
        </h4>
        <div
          className={`divide-y rounded-2xl border ${
            darkMode
              ? 'divide-white/8 border-white/10 bg-[#1b2220]'
              : 'divide-[#14231d]/8 border-[#14231d]/8 bg-white'
          }`}
        >
          {meals.slice(1).map((meal) => (
            <button
              key={meal.id}
              type="button"
              onClick={() => openMealDetail(meal.id)}
              className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors duration-150 ${
                darkMode ? 'hover:bg-white/5' : 'hover:bg-[#faf7f2]'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  darkMode ? 'bg-[#17362b] text-[#4ce0a8]' : 'bg-[#dff2ea] text-[#0b6b58]'
                }`}
              >
                <Utensils className="h-3.5 w-3.5" strokeWidth={1.6} />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-[12.5px] font-medium ${darkMode ? 'text-[#f0f4f2]' : 'text-[#14231d]'}`}>
                  {meal.name}
                </p>
                <p className={`text-[11px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
                  {meal.timeLabel} · <span className="font-mono-num">{meal.carbs} g carbs</span>
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 opacity-50" strokeWidth={1.6} />
            </button>
          ))}
        </div>
      </div>

      {/* Inline Log Glucose Reading Sheet */}
      {logModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-reading-title"
          className="absolute inset-0 z-30 flex items-end bg-black/50 p-3"
        >
          <form
            onSubmit={submitReading}
            className={`w-full rounded-2xl p-4 shadow-lg ${
              darkMode ? 'bg-[#1a221f] text-[#faf7f2]' : 'bg-white text-[#14231d]'
            }`}
          >
            <div className="flex items-center justify-between">
              <h4 id="log-reading-title" className="text-[15px] font-semibold">
                Log glucose reading
              </h4>
              <button
                type="button"
                aria-label="Close glucose entry"
                onClick={() => setLogModalOpen(false)}
                className="rounded-lg p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label htmlFor="sim-glucose-input" className="mt-3 block text-[12px] opacity-80">
              Glucose value (20–600 mg/dL)
            </label>
            <input
              id="sim-glucose-input"
              type="number"
              min={20}
              max={600}
              value={glucoseInput}
              onChange={(e) => setGlucoseInput(e.target.value)}
              className={`font-mono-num mt-1.5 w-full rounded-xl border px-3 py-2 text-[15px] ${
                darkMode
                  ? 'border-white/15 bg-[#121815] text-white'
                  : 'border-[#14231d]/18 bg-[#faf7f2] text-[#14231d]'
              }`}
            />
            {inputError && <p className="mt-1.5 text-[11px] text-[#d9534f]">{inputError}</p>}
            <p className="mt-2 text-[11px] opacity-70">
              Validated against BR-2 bounds and updates Dashboard &amp; Insights immediately.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className={`flex-1 rounded-xl border py-2 text-[12.5px] font-medium ${
                  darkMode ? 'border-white/15 text-[#c7d6d0]' : 'border-[#14231d]/15 text-[#41554d]'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#0b6b58] py-2 text-[12.5px] font-medium text-white hover:bg-[#085646]"
              >
                Save reading
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
