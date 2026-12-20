import { useState } from 'react';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Globe,
  Moon,
  Shield,
  Sliders,
  Sun,
  Target,
} from 'lucide-react';
import { DEFAULT_CALIBRATION } from '../../../lib/odeSolver';
import { useSimulator } from '../SimulatorContext';

export function SettingsScreen() {
  const { darkMode, toggleDarkMode, overlay, setOverlay, targets, updateTargets } = useSimulator();
  const [draftTargets, setDraftTargets] = useState(targets);
  const [savedNotice, setSavedNotice] = useState(false);

  // Sub-view: Nutrition targets
  if (overlay === 'settings-targets') {
    const save = (e: React.FormEvent) => {
      e.preventDefault();
      updateTargets({
        calories: Math.max(800, Number(draftTargets.calories) || 2000),
        carbs: Math.max(50, Number(draftTargets.carbs) || 275),
        protein: Math.max(20, Number(draftTargets.protein) || 50),
        fat: Math.max(20, Number(draftTargets.fat) || 78),
        fiber: Math.max(10, Number(draftTargets.fiber) || 28),
      });
      setSavedNotice(true);
      window.setTimeout(() => {
        setSavedNotice(false);
        setOverlay('settings');
      }, 650);
    };

    return (
      <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-5">
        <div className="flex items-center gap-2 pt-2 pb-3">
          <button
            type="button"
            onClick={() => setOverlay('settings')}
            className="rounded-lg p-1 opacity-75 hover:opacity-100"
            aria-label="Back to settings"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-[18px] font-semibold">Nutrition targets</h3>
        </div>

        <form
          onSubmit={save}
          className={`space-y-3 rounded-2xl border p-4 ${
            darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
          }`}
        >
          <p className={`text-[11.5px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
            Adjusting daily targets immediately updates the rings on the Dashboard.
          </p>

          {(
            [
              ['calories', 'Calories (kcal/day)'],
              ['carbs', 'Carbs (g/day)'],
              ['protein', 'Protein (g/day)'],
              ['fat', 'Fat (g/day)'],
              ['fiber', 'Fiber (g/day)'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label htmlFor={`target-${key}`} className="block text-[11.5px] font-medium opacity-85">
                {label}
              </label>
              <input
                id={`target-${key}`}
                type="number"
                value={draftTargets[key]}
                onChange={(e) =>
                  setDraftTargets((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                }
                className={`font-mono-num mt-1 w-full rounded-xl border px-3 py-2 text-[13px] ${
                  darkMode
                    ? 'border-white/12 bg-[#131816] text-white'
                    : 'border-[#14231d]/12 bg-[#faf7f2] text-[#14231d]'
                }`}
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            {savedNotice ? 'Targets saved' : 'Save targets'}
          </button>
        </form>
      </div>
    );
  }

  // Sub-view: Model details
  if (overlay === 'settings-model') {
    return (
      <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-5">
        <div className="flex items-center gap-2 pt-2 pb-3">
          <button
            type="button"
            onClick={() => setOverlay('settings')}
            className="rounded-lg p-1 opacity-75 hover:opacity-100"
            aria-label="Back to settings"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-[18px] font-semibold">Model details</h3>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-[#0c2f25] p-4 text-[#faf7f2]">
            <p className="text-[11.5px] text-[#9ebbb0]">Active serving path</p>
            <p className="mt-1 text-[15px] font-semibold">Explicit Physics ODE (Zero residual)</p>
            <div className="mt-3 grid grid-cols-3 gap-2 font-mono-num">
              <div className="rounded-xl bg-[#163f32] p-2">
                <div className="text-[10px] text-[#9ebbb0]">G_b</div>
                <div className="text-[13px] font-semibold">{DEFAULT_CALIBRATION.baselineGlucose}</div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2">
                <div className="text-[10px] text-[#9ebbb0]">k_abs</div>
                <div className="text-[13px] font-semibold">{DEFAULT_CALIBRATION.carbAbsorptionRate}</div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2">
                <div className="text-[10px] text-[#9ebbb0]">S_i</div>
                <div className="text-[13px] font-semibold">{DEFAULT_CALIBRATION.insulinSensitivity}</div>
              </div>
            </div>
          </div>

          <div
            className={`space-y-2 rounded-2xl border p-3.5 text-[11.5px] leading-relaxed ${
              darkMode
                ? 'border-white/10 bg-[#1b2220] text-[#b4ccc2]'
                : 'border-[#14231d]/8 bg-white text-[#41554d]'
            }`}
          >
            <p className={`font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
              Calibration provenance
            </p>
            <p>
              Fitted parameters search 36 pairs of absorption rate and insulin sensitivity across ≥ 3 eligible earlier meal windows. Below 3 windows, BMI-rule defaults stay explicitly labeled.
            </p>
            <p>
              Mode B (CGM-gap bundle) is held at release gate (85.08% iAUC coverage exceeded the 85% ceiling), so missing-sensor states explicitly abstain.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Sub-view: Data & Privacy
  if (overlay === 'settings-privacy') {
    return (
      <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-5">
        <div className="flex items-center gap-2 pt-2 pb-3">
          <button
            type="button"
            onClick={() => setOverlay('settings')}
            className="rounded-lg p-1 opacity-75 hover:opacity-100"
            aria-label="Back to settings"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h3 className="text-[18px] font-semibold">Data &amp; privacy</h3>
        </div>
        <div
          className={`space-y-2.5 rounded-2xl border p-4 text-[12px] leading-relaxed ${
            darkMode
              ? 'border-white/10 bg-[#1b2220] text-[#b4ccc2]'
              : 'border-[#14231d]/8 bg-white text-[#41554d]'
          }`}
        >
          <p className={`font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
            Authenticated ownership &amp; field encryption
          </p>
          <p>
            Health fields (glucose, meals, profiles, calibration snapshots) are encrypted with Fernet (AES-128-CBC + HMAC-SHA256). Passwords use PBKDF2-HMAC-SHA256 with 260,000 iterations.
          </p>
          <p>
            Meal photographs are served strictly through owner-checked routes rather than public URLs. Deleting an account revokes token identity and wipes owned records.
          </p>
        </div>
      </div>
    );
  }

  // Main Settings list
  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-5">
      <div className="flex items-center gap-2 pt-2 pb-3">
        <button
          type="button"
          onClick={() => setOverlay(null)}
          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
            darkMode
              ? 'border-white/12 bg-[#1f2925] text-[#faf7f2]'
              : 'border-[#14231d]/10 bg-white text-[#14231d]'
          }`}
          aria-label="Close settings"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h3 className="text-[19px] font-semibold">Settings</h3>
      </div>

      {/* Group 1 */}
      <div
        className={`divide-y rounded-2xl border ${
          darkMode
            ? 'divide-white/8 border-white/10 bg-[#1b2220]'
            : 'divide-[#14231d]/8 border-[#14231d]/8 bg-white'
        }`}
      >
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </span>
            <div>
              <p className="text-[13px] font-medium">Appearance</p>
              <p className="text-[11px] opacity-65">{darkMode ? 'Dark mode active' : 'Light mode active'}</p>
            </div>
          </div>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              darkMode ? 'bg-[#17362b] text-[#4ce0a8]' : 'bg-[#dff2ea] text-[#082920]'
            }`}
          >
            {darkMode ? 'Dark' : 'Light'}
          </span>
        </button>

        <div className="flex items-center justify-between px-3.5 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              <Globe className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-medium">Language</p>
              <p className="text-[10.5px] opacity-65">English (Urdu RTL supported on Android)</p>
            </div>
          </div>
          <span className="font-mono-num text-[11px] opacity-70">EN</span>
        </div>

        <button
          type="button"
          onClick={() => setOverlay('settings-privacy')}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              <Shield className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-medium">Data &amp; privacy</span>
          </div>
          <ChevronRight className="h-4 w-4 opacity-50" />
        </button>
      </div>

      {/* Group 2 */}
      <div
        className={`mt-3 divide-y rounded-2xl border ${
          darkMode
            ? 'divide-white/8 border-white/10 bg-[#1b2220]'
            : 'divide-[#14231d]/8 border-[#14231d]/8 bg-white'
        }`}
      >
        <button
          type="button"
          onClick={() => setOverlay('settings-model')}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-medium">Model details</p>
              <p className="font-mono-num text-[10.5px] opacity-65">Physics ODE · k_abs 0.06 · S_i 0.0015</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 opacity-50" />
        </button>

        <button
          type="button"
          onClick={() => {
            setDraftTargets(targets);
            setOverlay('settings-targets');
          }}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[13px] font-medium">Nutrition targets</p>
              <p className="font-mono-num text-[10.5px] opacity-65">
                {targets.calories} kcal · {targets.carbs} g carbs
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 opacity-50" />
        </button>

        <button
          type="button"
          onClick={() => setOverlay('onboarding')}
          className="flex w-full items-center justify-between px-3.5 py-3 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dff2ea] text-[#0b6b58]">
              <Sliders className="h-4 w-4" />
            </span>
            <span className="text-[13px] font-medium">Replay feature tour</span>
          </div>
          <ChevronRight className="h-4 w-4 opacity-50" />
        </button>
      </div>

      <p className="mt-4 text-center text-[10.5px] opacity-55">
        GlycoTwin Interactive Simulator · Educational decision support only
      </p>
    </div>
  );
}
