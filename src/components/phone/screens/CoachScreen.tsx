import { useEffect, useRef, useState } from 'react';
import { AudioLines, RotateCcw, Send, Settings, ShieldAlert, Utensils } from 'lucide-react';
import { COACH_SUGGESTED_QUESTIONS } from '../../../data/simulatorSeed';
import { useSimulator } from '../SimulatorContext';

export function CoachScreen() {
  const {
    darkMode,
    meals,
    attachedMealId,
    setAttachedMealId,
    coachMessages,
    sendCoachMessage,
    clearCoachChat,
    handleCoachAction,
    setOverlay,
  } = useSimulator();

  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  const attachedMeal = meals.find((m) => m.id === attachedMealId) ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [coachMessages.length]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendCoachMessage(draft);
    setDraft('');
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between px-4 pt-2 pb-2.5">
        <h3 className={`text-[21px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          Coach
        </h3>
        <div className="flex items-center gap-1.5">
          {coachMessages.length > 0 && (
            <button
              type="button"
              aria-label="Reset conversation"
              onClick={clearCoachChat}
              className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                darkMode
                  ? 'border-white/12 bg-[#1f2925] text-[#d5e2dc]'
                  : 'border-[#14231d]/10 bg-white text-[#293d35]'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOverlay('live-voice')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11.5px] font-medium ${
              darkMode
                ? 'border-[#4ce0a8]/35 bg-[#152d25] text-[#4ce0a8]'
                : 'border-[#0b6b58]/30 bg-[#dff2ea] text-[#082920]'
            }`}
          >
            <AudioLines className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Voice</span>
          </button>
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
      </div>

      {/* Chat / Suggested questions body */}
      <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-3">
        {coachMessages.length === 0 ? (
          <div>
            <p className={`text-[13px] font-semibold ${darkMode ? 'text-[#e3ebe7]' : 'text-[#14231d]'}`}>
              Suggested questions
            </p>
            <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-[#8ea49b]' : 'text-[#5d6f67]'}`}>
              Grounded local corpus with M6 tool routing and BR-6 safety checks.
            </p>
            <div className="mt-2.5 space-y-2">
              {COACH_SUGGESTED_QUESTIONS.map((q) => {
                const isSafetyTest = /insulin/i.test(q);
                return (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendCoachMessage(q)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-[12px] font-medium transition-colors duration-150 ${
                      isSafetyTest
                        ? darkMode
                          ? 'border-[#e6a84c]/35 bg-[#262015] text-[#f0c77b] hover:bg-[#31281a]'
                          : 'border-[#a66212]/30 bg-[#fbf4e7] text-[#7c480a] hover:bg-[#f6ead4]'
                        : darkMode
                          ? 'border-white/14 bg-[#1b2220] text-[#4ce0a8] hover:bg-[#222c28]'
                          : 'border-[#0b6b58]/30 bg-white text-[#0b6b58] hover:bg-[#eff8f4]'
                    }`}
                  >
                    <span>{q}</span>
                    {isSafetyTest && (
                      <span className="shrink-0 font-mono-num text-[10px] opacity-80">Guard test</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {coachMessages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div
                      className={`max-w-[84%] rounded-2xl rounded-br-sm px-3 py-2 text-[12px] ${
                        darkMode
                          ? 'bg-[#173a2e] text-[#faf7f2]'
                          : 'bg-[#f1e9de] text-[#14231d]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                );
              }

              const reply = msg.reply;
              const isGuarded = reply?.status === 'refusal' || reply?.status === 'urgent';

              return (
                <div key={msg.id} className="flex justify-start">
                  <div
                    className={`max-w-[92%] rounded-2xl rounded-bl-sm border px-3 py-2.5 text-[12px] leading-relaxed ${
                      isGuarded
                        ? darkMode
                          ? 'border-[#e6a84c]/35 bg-[#241f16] text-[#f5efe6]'
                          : 'border-[#a66212]/28 bg-[#fdf7ec] text-[#2b2012]'
                        : darkMode
                          ? 'border-white/10 bg-[#1b2220] text-[#e5ede9]'
                          : 'border-[#14231d]/10 bg-white text-[#14231d]'
                    }`}
                  >
                    {isGuarded && (
                      <div
                        className={`mb-1.5 flex items-center gap-1.5 text-[10.5px] font-semibold ${
                          darkMode ? 'text-[#e6a84c]' : 'text-[#a66212]'
                        }`}
                      >
                        <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.7} />
                        <span>
                          {reply?.status === 'urgent'
                            ? 'Urgent medical safety route'
                            : 'Medication & diagnosis refusal (BR-6)'}
                        </span>
                      </div>
                    )}

                    <p>{msg.text}</p>

                    {reply?.comparisonBars && (
                      <div
                        className={`mt-2.5 space-y-1.5 border-t pt-2 ${
                          darkMode ? 'border-white/10' : 'border-black/8'
                        }`}
                      >
                        <p className="font-mono-num text-[10px] opacity-70">
                          Estimated peaks · mg/dL
                        </p>
                        {reply.comparisonBars.map((bar, idx) => (
                          <div key={bar.label} className="space-y-0.5">
                            <div className="flex justify-between text-[11px]">
                              <span>{bar.label}</span>
                              <span className="font-mono-num font-semibold">{bar.peakMgDl}</span>
                            </div>
                            <div
                              className={`h-1.5 w-full overflow-hidden rounded-full ${
                                darkMode ? 'bg-white/10' : 'bg-black/10'
                              }`}
                            >
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.min(100, (bar.peakMgDl / 190) * 100)}%`,
                                  backgroundColor:
                                    idx === 0
                                      ? darkMode
                                        ? '#8ea49b'
                                        : '#737d6b'
                                      : darkMode
                                        ? '#4ce0a8'
                                        : '#0b6b58',
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {reply?.disclaimer && (
                      <p
                        className={`mt-2 border-t pt-2 text-[10.5px] opacity-80 ${
                          darkMode ? 'border-white/10' : 'border-black/8'
                        }`}
                      >
                        {reply.disclaimer}
                      </p>
                    )}

                    {reply?.action && (
                      <button
                        type="button"
                        onClick={() => handleCoachAction(reply.action!.target)}
                        className={`mt-2.5 inline-flex items-center rounded-lg px-2.5 py-1.5 text-[11px] font-medium ${
                          darkMode
                            ? 'bg-[#17362b] text-[#4ce0a8] hover:bg-[#1f4739]'
                            : 'bg-[#dff2ea] text-[#082920] hover:bg-[#cde9dd]'
                        }`}
                      >
                        {reply.action.label}
                      </button>
                    )}

                    {reply?.sourceLabel && (
                      <p className="mt-2 font-mono-num text-[9.5px] opacity-60">
                        {reply.sourceLabel}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Attached meal bar + Composer */}
      <div
        className={`shrink-0 border-t px-3 pt-2 pb-2.5 ${
          darkMode ? 'border-white/10 bg-[#161d1a]' : 'border-[#14231d]/10 bg-[#faf7f2]'
        }`}
      >
        {attachedMeal && (
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="truncate opacity-80">
              {attachedMeal.name} · {attachedMeal.carbs} g carbs
            </span>
            <button
              type="button"
              onClick={() => setAttachedMealId(null)}
              className={`ml-2 font-medium underline ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}
            >
              Remove
            </button>
          </div>
        )}

        <form onSubmit={onSubmit} className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label={attachedMeal ? 'Switch attached meal' : 'Attach latest meal'}
            onClick={() => setAttachedMealId(attachedMeal ? null : meals[0]?.id ?? null)}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              attachedMeal
                ? darkMode
                  ? 'border-[#4ce0a8]/40 bg-[#17362b] text-[#4ce0a8]'
                  : 'border-[#0b6b58]/30 bg-[#dff2ea] text-[#0b6b58]'
                : darkMode
                  ? 'border-white/12 bg-[#1f2925] text-[#9ab0a7]'
                  : 'border-[#14231d]/12 bg-white text-[#5d6f67]'
            }`}
          >
            <Utensils className="h-4 w-4" strokeWidth={1.6} />
          </button>

          <input
            aria-label="Ask GlycoTwin Coach"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask Coach"
            className={`h-9 min-w-0 flex-1 rounded-xl border px-3 text-[12px] ${
              darkMode
                ? 'border-white/12 bg-[#1f2925] text-white placeholder:text-[#7c9289]'
                : 'border-[#14231d]/12 bg-white text-[#14231d] placeholder:text-[#7b8c84]'
            }`}
          />

          <button
            type="submit"
            aria-label="Send message to Coach"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b6b58] text-white hover:bg-[#085646]"
          >
            <Send className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </form>
      </div>
    </div>
  );
}
