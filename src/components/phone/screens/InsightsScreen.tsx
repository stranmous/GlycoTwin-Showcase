import { useState } from 'react';
import { Activity, Settings } from 'lucide-react';
import { INSIGHTS_PERIODS } from '../../../data/simulatorSeed';
import { useSimulator } from '../SimulatorContext';

export function InsightsScreen() {
  const {
    darkMode,
    insightsPeriod,
    setInsightsPeriod,
    latestGlucose,
    meals,
    setOverlay,
  } = useSimulator();

  const periodData = INSIGHTS_PERIODS[insightsPeriod];

  // Reflect latest manual reading on the final point of the selected period
  const series = periodData.series.map((pt, idx) =>
    idx === periodData.series.length - 1
      ? { ...pt, mgDl: latestGlucose.mgDl, source: latestGlucose.source }
      : pt,
  );

  const [activeIdx, setActiveIdx] = useState(series.length - 1);
  const clampedIdx = Math.min(activeIdx, series.length - 1);
  const activePoint = series[clampedIdx];

  // SVG chart geometry
  const W = 280;
  const H = 128;
  const padL = 30;
  const padR = 10;
  const padT = 10;
  const padB = 22;
  const minY = 50;
  const maxY = 210;

  const xPos = (i: number) =>
    padL + (i / Math.max(1, series.length - 1)) * (W - padL - padR);
  const yPos = (v: number) =>
    padT + ((maxY - Math.max(minY, Math.min(maxY, v))) / (maxY - minY)) * (H - padT - padB);

  const linePath = series
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(pt.mgDl).toFixed(1)}`)
    .join(' ');

  const bandTop = yPos(180);
  const bandBottom = yPos(70);

  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-4">
      {/* Header */}
      <div className="flex items-center justify-between pt-2 pb-2">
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
          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
            darkMode
              ? 'border-white/12 bg-[#1f2925] text-[#d5e2dc]'
              : 'border-[#14231d]/10 bg-white text-[#293d35]'
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>

      <h3 className={`text-[22px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
        Insights
      </h3>

      {/* Period segmented control */}
      <div
        role="tablist"
        aria-label="Insights period"
        className={`mt-2.5 grid grid-cols-3 rounded-xl p-1 ${
          darkMode ? 'bg-[#1c2522]' : 'bg-[#f1e9de]'
        }`}
      >
        {(['today', '7d', '30d'] as const).map((pid) => {
          const selected = insightsPeriod === pid;
          return (
            <button
              key={pid}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setInsightsPeriod(pid);
                setActiveIdx(INSIGHTS_PERIODS[pid].series.length - 1);
              }}
              className={`rounded-lg py-1.5 text-[12px] font-medium transition-colors duration-150 ${
                selected
                  ? 'bg-[#0c2f25] text-[#faf7f2]'
                  : darkMode
                    ? 'text-[#a3b5ad] hover:text-white'
                    : 'text-[#41554d] hover:text-[#14231d]'
              }`}
            >
              {INSIGHTS_PERIODS[pid].label}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[11.5px]">
        <span className={darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}>{periodData.dateRange}</span>
        <span className={`text-[11px] font-medium ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
          Recorded history only
        </span>
      </div>

      {/* Glucose in range dark card */}
      <div className="mt-2.5 rounded-2xl bg-[#0c2f25] p-4 text-[#faf7f2]">
        <div className="flex items-start justify-between">
          <span className="text-[12px] font-medium text-[#b8cfc5]">Glucose in range</span>
          <Activity className="h-4 w-4 text-[#8be4bf]" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <div className="font-mono-num mt-1 text-[32px] font-semibold leading-none">
          {periodData.tirPercent.toFixed(1)}%
        </div>
        <p className="mt-1.5 text-[11px] text-[#b4ccc2]">
          Of observed CGM time within 70–180 mg/dL
        </p>
        <p className="text-[11px] text-[#8eb0a2]">
          {periodData.coveragePercent.toFixed(1)}% of this period covered by CGM
        </p>

        {/* Stacked TIR progress bar */}
        <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-white/12">
          {periodData.belowPercent > 0 && (
            <div style={{ width: `${periodData.belowPercent}%` }} className="bg-[#e07b6b]" />
          )}
          <div style={{ width: `${periodData.tirPercent}%` }} className="bg-[#8de0b2]" />
          {periodData.abovePercent > 0 && (
            <div style={{ width: `${periodData.abovePercent}%` }} className="bg-[#e4ad5b]" />
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 text-center">
          <div>
            <div className="font-mono-num text-[13px] font-semibold">{periodData.belowPercent}%</div>
            <div className="text-[10px] text-[#9ebbb0]">Below</div>
          </div>
          <div>
            <div className="font-mono-num text-[13px] font-semibold text-[#8de0b2]">
              {periodData.tirPercent}%
            </div>
            <div className="text-[10px] text-[#9ebbb0]">In range</div>
          </div>
          <div>
            <div className="font-mono-num text-[13px] font-semibold">{periodData.abovePercent}%</div>
            <div className="text-[10px] text-[#9ebbb0]">Above</div>
          </div>
        </div>

        <div className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-[#b4ccc2]">
          <div>
            Mean glucose · <span className="font-mono-num text-[#faf7f2]">{periodData.meanGlucose} mg/dL</span>
          </div>
          <div className="mt-0.5 text-[10.5px] text-[#8eb0a2]">{periodData.deltaText}</div>
        </div>
      </div>

      {/* Glucose history chart card */}
      <div
        className={`mt-3.5 rounded-2xl border p-3.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <div className="flex items-baseline justify-between">
          <h4 className={`text-[14px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
            Glucose history
          </h4>
          <span className={`text-[10.5px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
            Band 70–180 mg/dL
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="mt-2 h-32 w-full"
          role="img"
          aria-label={`Observed glucose history for ${periodData.label}`}
        >
          {/* Reference target band */}
          <rect
            x={padL}
            y={bandTop}
            width={W - padL - padR}
            height={bandBottom - bandTop}
            fill={darkMode ? 'rgba(76, 224, 168, 0.10)' : 'rgba(11, 107, 88, 0.08)'}
          />
          {[200, 180, 120, 70].map((tick) => (
            <g key={tick}>
              <line
                x1={padL}
                x2={W - padR}
                y1={yPos(tick)}
                y2={yPos(tick)}
                stroke={darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(20,35,29,0.10)'}
                strokeDasharray={tick === 180 || tick === 70 ? '3 3' : undefined}
              />
              <text
                x={padL - 4}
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

          {/* Observed curve */}
          <path
            d={linePath}
            fill="none"
            stroke={darkMode ? '#4ce0a8' : '#0b6b58'}
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Interactive points */}
          {series.map((pt, i) => {
            const isSelected = i === clampedIdx;
            return (
              <g key={pt.timeLabel} onClick={() => setActiveIdx(i)} className="cursor-pointer">
                <circle cx={xPos(i)} cy={yPos(pt.mgDl)} r={10} fill="transparent" />
                <circle
                  cx={xPos(i)}
                  cy={yPos(pt.mgDl)}
                  r={isSelected ? 4.5 : 2.6}
                  fill={isSelected ? (darkMode ? '#4ce0a8' : '#0b6b58') : darkMode ? '#1b2220' : '#ffffff'}
                  stroke={darkMode ? '#4ce0a8' : '#0b6b58'}
                  strokeWidth="1.8"
                />
              </g>
            );
          })}
        </svg>

        {/* Selected reading callout + Prev/Next */}
        <div
          className={`mt-1 flex items-center justify-between rounded-xl px-3 py-2 text-[11.5px] ${
            darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'
          }`}
        >
          <div>
            <span className="font-mono-num font-semibold">{activePoint.mgDl} mg/dL</span>
            <p className={`text-[10.5px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
              {activePoint.timeLabel} · {activePoint.source}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium">
            <button
              type="button"
              disabled={clampedIdx <= 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
              className={`disabled:opacity-35 ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}
            >
              Prev
            </button>
            <button
              type="button"
              disabled={clampedIdx >= series.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(series.length - 1, i + 1))}
              className={`disabled:opacity-35 ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Readings after meals */}
      <div
        className={`mt-3.5 rounded-2xl border p-3.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <h4 className={`text-[14px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          Readings after meals
        </h4>
        <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
          Highest reading recorded within two hours of each meal. Forecasts stay separate.
        </p>
        <div className="mt-2.5 space-y-2">
          {meals.slice(0, 3).map((m) => (
            <div
              key={m.id}
              className={`rounded-xl px-3 py-2 text-[11.5px] ${
                darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'
              }`}
            >
              <div className="flex justify-between font-medium">
                <span>{m.name}</span>
                <span className="font-mono-num text-[11px] opacity-75">{m.carbs} g carbs</span>
              </div>
              <p className={`mt-0.5 text-[10.5px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
                {m.postMealGlucose ?? 'No CGM reading recorded in the two-hour window'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
