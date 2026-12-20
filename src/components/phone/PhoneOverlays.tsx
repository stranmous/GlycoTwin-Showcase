import { useState } from 'react';
import { AudioLines, ChevronLeft, ChevronRight, GitFork, MessageCircle, X } from 'lucide-react';
import { useSimulator } from './SimulatorContext';

export function MealDetailOverlay() {
  const {
    darkMode,
    meals,
    selectedMealId,
    setOverlay,
    openWhatIfForMeal,
    setAttachedMealId,
    setActiveTab,
    sendCoachMessage,
  } = useSimulator();

  const meal = meals.find((m) => m.id === selectedMealId) ?? meals[0];
  if (!meal) return null;

  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-5">
      <div className="flex items-center gap-2 pt-2 pb-3">
        <button
          type="button"
          onClick={() => setOverlay(null)}
          className="rounded-lg p-1 opacity-75 hover:opacity-100"
          aria-label="Back to dashboard"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div>
          <h3 className="text-[17px] font-semibold leading-tight">{meal.name}</h3>
          <p className="text-[11px] opacity-65">{meal.timeLabel}</p>
        </div>
      </div>

      {meal.imagePath && (
        <img
          src={meal.imagePath}
          alt={meal.name}
          width={320}
          height={160}
          className="h-40 w-full rounded-2xl object-cover"
        />
      )}

      <div
        className={`mt-3 rounded-2xl border p-3.5 ${
          darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
        }`}
      >
        <p className="text-[12.5px] font-semibold">Nutrition breakdown</p>
        <div className="mt-2 grid grid-cols-2 gap-2 font-mono-num text-[12px]">
          <div className={`rounded-xl p-2.5 ${darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'}`}>
            <span className="block text-[10px] opacity-65">Calories</span>
            <span className="font-semibold">{meal.calories} kcal</span>
          </div>
          <div className={`rounded-xl p-2.5 ${darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'}`}>
            <span className="block text-[10px] opacity-65">Carbs</span>
            <span className="font-semibold">{meal.carbs} g</span>
          </div>
          <div className={`rounded-xl p-2.5 ${darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'}`}>
            <span className="block text-[10px] opacity-65">Protein / Fat</span>
            <span className="font-semibold">
              {meal.protein} g / {meal.fat} g
            </span>
          </div>
          <div className={`rounded-xl p-2.5 ${darkMode ? 'bg-[#141a18]' : 'bg-[#faf7f2]'}`}>
            <span className="block text-[10px] opacity-65">Fiber</span>
            <span className="font-semibold">{meal.fiber === null ? 'Unknown' : `${meal.fiber} g`}</span>
          </div>
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed opacity-75">{meal.sourceNote}</p>
      </div>

      <div className="mt-3 space-y-2">
        <button
          type="button"
          onClick={() => openWhatIfForMeal(meal.id, { mode: 'portion', portionPercent: 75 })}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
        >
          <GitFork className="h-4 w-4" />
          <span>Run What if... scenario</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAttachedMealId(meal.id);
            setOverlay(null);
            setActiveTab('coach');
            sendCoachMessage('Explain my latest meal');
          }}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-[13px] font-medium ${
            darkMode
              ? 'border-white/15 text-[#faf7f2] hover:bg-white/5'
              : 'border-[#0b6b58]/35 text-[#0b6b58] hover:bg-[#dff2ea]/50'
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          <span>Ask Coach about this meal</span>
        </button>
      </div>
    </div>
  );
}

export function LiveVoiceOverlay() {
  const { darkMode, setOverlay } = useSimulator();
  const [listening, setListening] = useState(false);

  return (
    <div
      className={`flex flex-1 flex-col items-center justify-between px-5 py-4 ${
        darkMode ? 'bg-[#121815] text-[#faf7f2]' : 'bg-[#faf7f2] text-[#14231d]'
      }`}
    >
      <div className="flex w-full items-center justify-between">
        <span className="w-8" />
        <h3 className="text-[15px] font-semibold">Live Voice</h3>
        <button
          type="button"
          aria-label="Close Live Voice"
          onClick={() => setOverlay(null)}
          className={`flex h-8 w-8 items-center justify-center rounded-full ${
            darkMode ? 'bg-white/10 text-white' : 'bg-[#f1e9de] text-[#0b6b58]'
          }`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Acoustic orb matching Voice Chat.jpeg */}
      <div className="flex flex-col items-center text-center">
        <div
          className={`relative flex h-44 w-44 items-center justify-center rounded-full border ${
            darkMode ? 'border-white/12' : 'border-[#0b6b58]/16'
          }`}
        >
          <div
            className={`h-36 w-36 rounded-full ${listening ? 'voice-orb-active' : ''}`}
            style={{
              background:
                'radial-gradient(circle at 35% 32%, #7fd3b5 0%, #1d6454 38%, #0b3a30 72%, #07221c 100%)',
            }}
          />
        </div>

        <div className="mt-5 min-h-[76px] max-w-[260px]">
          {listening ? (
            <div className="space-y-1.5">
              <p className={`font-mono-num text-[11px] ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}>
                Simulated sample dialogue
              </p>
              <p className="text-[12.5px] font-medium">
                &ldquo;Which lunch raises my glucose more: biryani or daal and roti?&rdquo;
              </p>
              <p className="text-[11.5px] opacity-75">
                Biryani peaks around 158 mg/dL vs. 138 mg/dL for daal and roti from a 110 mg/dL baseline.
              </p>
            </div>
          ) : (
            <p className="text-[12px] opacity-70">
              Ask about a meal or scenario hands-free. Safety guards apply identically to voice transcripts.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setListening((v) => !v)}
        className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#0b6b58] px-6 py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
      >
        <AudioLines className="h-4 w-4" />
        <span>{listening ? 'End voice preview' : 'Start voice preview'}</span>
      </button>
    </div>
  );
}

const TOUR_SLIDES = [
  {
    title: 'Scan your meal',
    body: 'Photograph the plate, confirm the dish shortlist, and adjust or weigh your portion.',
    metric: 'Daal and roti · 54 g carbs · 12 g fiber',
  },
  {
    title: 'Explore a glucose forecast',
    body: 'See how a meal may affect two-hour glucose when an estimate is eligible.',
    metric: '154 mg/dL modeled peak · 30 min',
  },
  {
    title: 'Run a meal simulation',
    body: 'Move sliders for portion size, swaps, split meals, or a post-meal walk.',
    metric: '75% portion + 20-min walk comparison',
  },
  {
    title: 'Ask about your meal',
    body: 'Grounded plain-language coaching that refuses dosing or diagnostic requests.',
    metric: 'English · Urdu RTL · Roman Urdu',
  },
];

export function OnboardingOverlay() {
  const { setOverlay } = useSimulator();
  const [idx, setIdx] = useState(0);
  const slide = TOUR_SLIDES[idx];

  return (
    <div className="flex flex-1 flex-col justify-between bg-[#0c2f25] px-5 py-4 text-[#faf7f2]">
      <div className="flex items-center justify-between">
        <span className="text-[14px] font-medium">GlycoTwin tour</span>
        <button
          type="button"
          onClick={() => setOverlay(null)}
          className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] hover:bg-white/10"
        >
          Back to app
        </button>
      </div>

      <div>
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#133d30] p-4">
          {idx === 0 ? (
            <img
              src="./images/daal-roti.webp"
              alt="Daal and roti plate"
              width={260}
              height={140}
              className="h-36 w-full rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-36 flex-col justify-center rounded-xl bg-[#0c2920] px-4">
              <span className="font-mono-num text-[11px] text-[#4ce0a8]">
                Step {idx + 1} of {TOUR_SLIDES.length}
              </span>
              <p className="mt-2 font-mono-num text-[14px] font-medium text-[#faf7f2]">
                {slide.metric}
              </p>
            </div>
          )}
        </div>

        <h3 className="mt-4 text-[22px] font-semibold leading-tight">{slide.title}</h3>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#b8cfc5]">{slide.body}</p>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="rounded-lg p-1.5 text-[#b8cfc5] disabled:opacity-30"
            aria-label="Previous tour slide"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1.5">
            {TOUR_SLIDES.map((s, i) => (
              <span
                key={s.title}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? 'w-5 bg-[#d2eedf]' : 'w-1.5 bg-white/25'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            disabled={idx === TOUR_SLIDES.length - 1}
            onClick={() => setIdx((i) => Math.min(TOUR_SLIDES.length - 1, i + 1))}
            className="rounded-lg p-1.5 text-[#b8cfc5] disabled:opacity-30"
            aria-label="Next tour slide"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setOverlay(null)}
          className="w-full rounded-xl bg-[#d2eedf] py-2.5 text-[13px] font-medium text-[#082920]"
        >
          Return to live Dashboard
        </button>
        <p className="text-center text-[10.5px] text-[#9ebbb0]">
          Educational use only. Consult your healthcare team about treatment.
        </p>
      </div>
    </div>
  );
}
