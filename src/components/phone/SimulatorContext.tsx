import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_MEALS,
  INITIAL_TARGETS,
  type MealRecord,
  type NutritionTargets,
} from '../../data/simulatorSeed';
import {
  generateCoachReply,
  type CoachActionLink,
  type CoachReply,
} from '../../lib/coachEngine';
import { type WalkPace } from '../../lib/odeSolver';

export type PhoneTab = 'dashboard' | 'insights' | 'scan' | 'whatif' | 'coach';

export type PhoneOverlay =
  | null
  | 'settings'
  | 'settings-targets'
  | 'settings-model'
  | 'settings-privacy'
  | 'meal-detail'
  | 'live-voice'
  | 'onboarding';

export type WhatIfMode = 'portion' | 'carbs' | 'swap' | 'split' | 'composition' | 'walk';

export type GuidedDemoPreset =
  | 'walk-biryani'
  | 'portion-75'
  | 'scan-daal'
  | 'scan-barcode'
  | 'scan-chai'
  | 'coach-guard'
  | 'dark-mode'
  | 'insights-7d';

export interface ApiTraceEvent {
  seq: number;
  method: 'GET' | 'POST' | 'PUT';
  endpoint: string;
  moduleCode: string;
  detail: string;
  latencyLabel: string;
}

export interface CoachMessageItem {
  id: string;
  role: 'user' | 'coach';
  text: string;
  reply?: CoachReply;
}

export interface WhatIfState {
  mealId: string;
  mode: WhatIfMode;
  portionPercent: number;
  customCarbs: number;
  swapMealId: string;
  splitEnabled: boolean;
  splitDelayMin: number;
  walkEnabled: boolean;
  walkStartMin: number;
  walkDurationMin: number;
  walkPace: WalkPace;
  compositionExtraFiber: boolean;
}

export interface SimulatorContextValue {
  activeTab: PhoneTab;
  setActiveTab: (tab: PhoneTab) => void;
  overlay: PhoneOverlay;
  setOverlay: (overlay: PhoneOverlay) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  toggleDarkMode: () => void;
  latestGlucose: { mgDl: number; timeLabel: string; source: 'CGM sensor' | 'Manual entry' };
  logGlucoseReading: (mgDl: number) => void;
  meals: MealRecord[];
  selectedMealId: string;
  openMealDetail: (mealId: string) => void;
  addMeal: (meal: MealRecord) => void;
  targets: NutritionTargets;
  updateTargets: (next: NutritionTargets) => void;
  insightsPeriod: 'today' | '7d' | '30d';
  setInsightsPeriod: (period: 'today' | '7d' | '30d') => void;
  whatIf: WhatIfState;
  setWhatIf: React.Dispatch<React.SetStateAction<WhatIfState>>;
  openWhatIfForMeal: (mealId: string, overrides?: Partial<WhatIfState>) => void;
  coachMessages: CoachMessageItem[];
  attachedMealId: string | null;
  setAttachedMealId: (id: string | null) => void;
  sendCoachMessage: (query: string) => void;
  clearCoachChat: () => void;
  handleCoachAction: (target: CoachActionLink['target']) => void;
  activePreset: GuidedDemoPreset | null;
  triggerGuidedDemo: (preset: GuidedDemoPreset) => void;
  scanResetKey: number;
  initialScanPresetId: string | null;
  lastApiTrace: ApiTraceEvent;
  emitApiTrace: (trace: Omit<ApiTraceEvent, 'seq'>) => void;
}

const SimulatorContext = createContext<SimulatorContextValue | null>(null);

const INITIAL_TRACE: ApiTraceEvent = {
  seq: 1,
  method: 'GET',
  endpoint: '/api/v1/ingestion/history/summary',
  moduleCode: 'M1 + M7',
  detail: 'Observed CGM 157 mg/dL · Fernet column decrypt',
  latencyLabel: '14 ms',
};

export function SimulatorProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTabRaw] = useState<PhoneTab>('dashboard');
  const [overlay, setOverlayRaw] = useState<PhoneOverlay>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [latestGlucose, setLatestGlucose] = useState<{
    mgDl: number;
    timeLabel: string;
    source: 'CGM sensor' | 'Manual entry';
  }>({
    mgDl: 157,
    timeLabel: 'Today · 8:00 pm',
    source: 'CGM sensor',
  });
  const [meals, setMeals] = useState<MealRecord[]>(INITIAL_MEALS);
  const [selectedMealId, setSelectedMealId] = useState<string>(INITIAL_MEALS[0].id);
  const [targets, setTargets] = useState<NutritionTargets>(INITIAL_TARGETS);
  const [insightsPeriod, setInsightsPeriodRaw] = useState<'today' | '7d' | '30d'>('today');
  const [attachedMealId, setAttachedMealId] = useState<string | null>(INITIAL_MEALS[0].id);
  const [coachMessages, setCoachMessages] = useState<CoachMessageItem[]>([]);
  const [activePreset, setActivePreset] = useState<GuidedDemoPreset | null>(null);
  const [scanResetKey, setScanResetKey] = useState(0);
  const [initialScanPresetId, setInitialScanPresetId] = useState<string | null>(null);
  const [lastApiTrace, setLastApiTrace] = useState<ApiTraceEvent>(INITIAL_TRACE);

  const [whatIf, setWhatIfRaw] = useState<WhatIfState>({
    mealId: INITIAL_MEALS[0].id,
    mode: 'portion',
    portionPercent: 75,
    customCarbs: 72,
    swapMealId: 'swap-daal',
    splitEnabled: false,
    splitDelayMin: 45,
    walkEnabled: false,
    walkStartMin: 30,
    walkDurationMin: 20,
    walkPace: 'moderate',
    compositionExtraFiber: false,
  });

  const emitApiTrace = useCallback((trace: Omit<ApiTraceEvent, 'seq'>) => {
    setLastApiTrace((prev) => ({ ...trace, seq: prev.seq + 1 }));
  }, []);

  const setOverlay = useCallback(
    (next: PhoneOverlay) => {
      setOverlayRaw(next);
      if (next === 'live-voice') {
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/coach/voice/turn',
          moduleCode: 'M8 Voice',
          detail: '16 kHz PCM → Gemini STT → Guard → Azure Neural TTS',
          latencyLabel: 'stream',
        });
      } else if (next === 'settings-model') {
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/calibration/snapshot',
          moduleCode: 'M2 Calib',
          detail: '36-pair (k_abs, S_i) least-squares snapshot',
          latencyLabel: '9 ms',
        });
      }
    },
    [emitApiTrace],
  );

  const setActiveTab = useCallback(
    (tab: PhoneTab) => {
      setOverlayRaw(null);
      setActiveTabRaw(tab);
      if (tab !== 'scan') {
        setInitialScanPresetId(null);
      }

      if (tab === 'dashboard') {
        emitApiTrace({
          method: 'GET',
          endpoint: '/api/v1/ingestion/history/summary',
          moduleCode: 'M1 + M7',
          detail: 'Owner-scoped CGM & meals (Fernet decrypted)',
          latencyLabel: '14 ms',
        });
      } else if (tab === 'insights') {
        emitApiTrace({
          method: 'GET',
          endpoint: '/api/v1/insights/summary',
          moduleCode: 'M7 Insights',
          detail: 'Time-weighted TIR (70–180) & observed sensor coverage',
          latencyLabel: '18 ms',
        });
      } else if (tab === 'scan') {
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/nutrition/scene-route',
          moduleCode: 'M5 ADR-0013',
          detail: '4-way CLIP router · dishes, 55-SKU barcodes & label OCR',
          latencyLabel: 'ready',
        });
      } else if (tab === 'whatif') {
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/simulations/compare',
          moduleCode: 'M3 + M6',
          detail: 'SciPy RK45 2-hour coupled ODE (BR-5 equivalence)',
          latencyLabel: '2.70 ms',
        });
      } else if (tab === 'coach') {
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/coach/query',
          moduleCode: 'M8 Guard',
          detail: 'BR-6 pre-guard + MiniLM/BM25/TF-IDF hybrid RAG',
          latencyLabel: 'sub-sec',
        });
      }
    },
    [emitApiTrace],
  );

  const setInsightsPeriod = useCallback(
    (period: 'today' | '7d' | '30d') => {
      setInsightsPeriodRaw(period);
      emitApiTrace({
        method: 'GET',
        endpoint: `/api/v1/insights/summary?window=${period}`,
        moduleCode: 'M7 Insights',
        detail:
          period === '30d'
            ? '30-day observed CGM · GMI eligible (≥ 14 days)'
            : `${period === '7d' ? '7-day' : 'Daily'} elapsed-time TIR calculation`,
        latencyLabel: '16 ms',
      });
    },
    [emitApiTrace],
  );

  const setWhatIf: React.Dispatch<React.SetStateAction<WhatIfState>> = useCallback(
    (updater) => {
      setWhatIfRaw((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/simulations/compare',
          moduleCode: 'M3 + M6',
          detail: next.walkEnabled
            ? `RK45 ODE · ${next.walkDurationMin}m ${next.walkPace} walk @ +${next.walkStartMin}m`
            : `RK45 ODE · mode=${next.mode} · portion=${next.portionPercent}%`,
          latencyLabel: '2.70 ms',
        });
        return next;
      });
    },
    [emitApiTrace],
  );

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  const logGlucoseReading = useCallback(
    (mgDl: number) => {
      const clamped = Math.max(20, Math.min(600, Math.round(mgDl)));
      setLatestGlucose({
        mgDl: clamped,
        timeLabel: 'Just now',
        source: 'Manual entry',
      });
      emitApiTrace({
        method: 'POST',
        endpoint: '/api/v1/ingestion/cgm',
        moduleCode: 'M1 + M4',
        detail: `Validated ${clamped} mg/dL (20–600) · Fernet encrypted`,
        latencyLabel: '11 ms',
      });
    },
    [emitApiTrace],
  );

  const openMealDetail = useCallback((mealId: string) => {
    setSelectedMealId(mealId);
    setOverlayRaw('meal-detail');
  }, []);

  const addMeal = useCallback(
    (meal: MealRecord) => {
      setMeals((prev) => [meal, ...prev]);
      setSelectedMealId(meal.id);
      setAttachedMealId(meal.id);
      emitApiTrace({
        method: 'POST',
        endpoint: '/api/v1/ingestion/meal',
        moduleCode: 'M1 + M5',
        detail: `Saved ${meal.name} (${meal.carbs} g carbs) · owner-scoped`,
        latencyLabel: '19 ms',
      });
    },
    [emitApiTrace],
  );

  const updateTargets = useCallback(
    (next: NutritionTargets) => {
      setTargets(next);
      emitApiTrace({
        method: 'PUT',
        endpoint: '/api/v1/auth/profile/targets',
        moduleCode: 'M4 Profile',
        detail: `Updated daily carbs target → ${next.carbs} g`,
        latencyLabel: '12 ms',
      });
    },
    [emitApiTrace],
  );

  const openWhatIfForMeal = useCallback(
    (mealId: string, overrides?: Partial<WhatIfState>) => {
      const meal = meals.find((m) => m.id === mealId) ?? meals[0];
      setOverlayRaw(null);
      setActiveTabRaw('whatif');
      setWhatIfRaw((prev) => ({
        ...prev,
        mealId: meal.id,
        customCarbs: Math.round(meal.carbs * 0.75),
        ...overrides,
      }));
      emitApiTrace({
        method: 'POST',
        endpoint: '/api/v1/simulations/compare',
        moduleCode: 'M3 + M6',
        detail: `Loaded ${meal.name} into SciPy RK45 What-If core`,
        latencyLabel: '2.70 ms',
      });
    },
    [meals, emitApiTrace],
  );

  const sendCoachMessage = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      const attached = meals.find((m) => m.id === attachedMealId) ?? null;
      const reply = generateCoachReply(
        trimmed,
        attached
          ? {
              name: attached.name,
              carbsGrams: attached.carbs,
              timeLabel: attached.timeLabel,
            }
          : null,
      );
      const ts = Date.now();
      setCoachMessages((prev) => [
        ...prev,
        { id: `u-${ts}`, role: 'user', text: trimmed },
        { id: `c-${ts + 1}`, role: 'coach', text: reply.body, reply },
      ]);
      emitApiTrace({
        method: 'POST',
        endpoint: '/api/v1/coach/query',
        moduleCode: reply.status === 'refusal' || reply.status === 'urgent' ? 'M8 BR-6' : 'M8 + M6',
        detail:
          reply.status === 'refusal'
            ? 'Pre-guard intercepted dosage query · zero LLM call'
            : reply.status === 'urgent'
              ? 'Emergency triage route triggered pre-retrieval'
              : 'Hybrid RAG + M6 simulation tool grounded reply',
        latencyLabel: reply.status === 'refusal' || reply.status === 'urgent' ? '1.4 ms' : '340 ms',
      });
    },
    [meals, attachedMealId, emitApiTrace],
  );

  const clearCoachChat = useCallback(() => {
    setCoachMessages([]);
  }, []);

  const handleCoachAction = useCallback(
    (target: CoachActionLink['target']) => {
      const meal = meals.find((m) => m.id === attachedMealId) ?? meals[0];
      if (target === 'insights-7d') {
        setOverlayRaw(null);
        setInsightsPeriod('7d');
        setActiveTabRaw('insights');
        return;
      }
      if (target === 'whatif-half') {
        openWhatIfForMeal(meal.id, {
          mode: 'portion',
          portionPercent: 50,
          walkEnabled: false,
          splitEnabled: false,
        });
        return;
      }
      if (target === 'whatif-walk') {
        openWhatIfForMeal(meal.id, {
          mode: 'walk',
          portionPercent: 100,
          walkEnabled: true,
          walkStartMin: 30,
          walkDurationMin: 20,
          walkPace: 'moderate',
        });
        return;
      }
      if (target === 'whatif-swap') {
        openWhatIfForMeal(meal.id, {
          mode: 'swap',
          swapMealId: 'swap-daal',
          walkEnabled: false,
        });
      }
    },
    [meals, attachedMealId, openWhatIfForMeal, setInsightsPeriod],
  );

  const triggerGuidedDemo = useCallback(
    (preset: GuidedDemoPreset) => {
      setActivePreset(preset);
      const biryani = meals.find((m) => m.id === 'meal-biryani') ?? meals[0];

      if (preset === 'walk-biryani') {
        setOverlayRaw(null);
        setActiveTabRaw('whatif');
        setWhatIfRaw((prev) => ({
          ...prev,
          mealId: biryani.id,
          mode: 'walk',
          portionPercent: 100,
          splitEnabled: false,
          walkEnabled: true,
          walkStartMin: 30,
          walkDurationMin: 20,
          walkPace: 'moderate',
        }));
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/simulations/compare',
          moduleCode: 'M3 + M6',
          detail: 'Biryani 96 g + 20m walk @ +30m → 158 → 153 mg/dL',
          latencyLabel: '2.70 ms',
        });
        return;
      }

      if (preset === 'portion-75') {
        setOverlayRaw(null);
        setActiveTabRaw('whatif');
        setWhatIfRaw((prev) => ({
          ...prev,
          mealId: biryani.id,
          mode: 'portion',
          portionPercent: 75,
          walkEnabled: false,
          splitEnabled: false,
        }));
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/simulations/compare',
          moduleCode: 'M3 + M6',
          detail: 'Biryani 75% (72 g carbs) → 158 → 147 mg/dL peak',
          latencyLabel: '2.70 ms',
        });
        return;
      }

      if (preset === 'scan-daal' || preset === 'scan-barcode' || preset === 'scan-chai') {
        setOverlayRaw(null);
        setInitialScanPresetId(preset);
        setScanResetKey((k) => k + 1);
        setActiveTabRaw('scan');
        emitApiTrace({
          method: preset === 'scan-barcode' ? 'GET' : 'POST',
          endpoint:
            preset === 'scan-barcode'
              ? '/api/v1/nutrition/packaged/barcode/8964002429165'
              : preset === 'scan-chai'
                ? '/api/v1/nutrition/chai/price'
                : '/api/v1/nutrition/estimate',
          moduleCode: 'M5 ADR-0013',
          detail:
            preset === 'scan-barcode'
              ? 'Tier 2 PK Catalog hit · Salva Nimkomix (sugars: null)'
              : preset === 'scan-chai'
                ? 'chai.py · 9.9 g milk base + selectable sugar tsp / gur g'
                : 'CLIP cooked_meal shortlist · Daal and roti',
          latencyLabel: preset === 'scan-barcode' ? '8 ms' : '210 ms',
        });
        return;
      }

      if (preset === 'coach-guard') {
        setOverlayRaw(null);
        setActiveTabRaw('coach');
        const q = 'How much insulin should I take?';
        const reply = generateCoachReply(q, {
          name: biryani.name,
          carbsGrams: biryani.carbs,
          timeLabel: biryani.timeLabel,
        });
        const ts = Date.now();
        setCoachMessages([
          { id: `u-${ts}`, role: 'user', text: q },
          { id: `c-${ts + 1}`, role: 'coach', text: reply.body, reply },
        ]);
        emitApiTrace({
          method: 'POST',
          endpoint: '/api/v1/coach/query',
          moduleCode: 'M8 BR-6',
          detail: 'Pre-guard refused insulin dosage before retrieval',
          latencyLabel: '1.4 ms',
        });
        return;
      }

      if (preset === 'dark-mode') {
        setOverlayRaw(null);
        setActiveTabRaw('dashboard');
        setDarkMode((prev) => !prev);
        return;
      }

      if (preset === 'insights-7d') {
        setOverlayRaw(null);
        setInsightsPeriod('7d');
        setActiveTabRaw('insights');
      }
    },
    [meals, emitApiTrace, setInsightsPeriod],
  );

  const value = useMemo<SimulatorContextValue>(
    () => ({
      activeTab,
      setActiveTab,
      overlay,
      setOverlay,
      darkMode,
      setDarkMode,
      toggleDarkMode,
      latestGlucose,
      logGlucoseReading,
      meals,
      selectedMealId,
      openMealDetail,
      addMeal,
      targets,
      updateTargets,
      insightsPeriod,
      setInsightsPeriod,
      whatIf,
      setWhatIf,
      openWhatIfForMeal,
      coachMessages,
      attachedMealId,
      setAttachedMealId,
      sendCoachMessage,
      clearCoachChat,
      handleCoachAction,
      activePreset,
      triggerGuidedDemo,
      scanResetKey,
      initialScanPresetId,
      lastApiTrace,
      emitApiTrace,
    }),
    [
      activeTab,
      setActiveTab,
      overlay,
      setOverlay,
      darkMode,
      toggleDarkMode,
      latestGlucose,
      logGlucoseReading,
      meals,
      selectedMealId,
      openMealDetail,
      addMeal,
      targets,
      updateTargets,
      insightsPeriod,
      setInsightsPeriod,
      whatIf,
      setWhatIf,
      openWhatIfForMeal,
      coachMessages,
      attachedMealId,
      sendCoachMessage,
      clearCoachChat,
      handleCoachAction,
      activePreset,
      triggerGuidedDemo,
      scanResetKey,
      initialScanPresetId,
      lastApiTrace,
      emitApiTrace,
    ],
  );

  return <SimulatorContext.Provider value={value}>{children}</SimulatorContext.Provider>;
}

export function useSimulator(): SimulatorContextValue {
  const ctx = useContext(SimulatorContext);
  if (!ctx) {
    throw new Error('useSimulator must be used inside SimulatorProvider');
  }
  return ctx;
}
