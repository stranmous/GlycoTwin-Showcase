import { useState } from 'react';
import { ArrowUpRight, AudioLines, CheckCircle2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SCANNER_FLOWS, VOICE_BENEFITS } from '../../data/architecture';
import { useSimulator } from '../phone/SimulatorContext';

const WAVE_BAR_HEIGHTS = [16, 30, 22, 42, 28, 48, 34, 24, 44, 30, 18, 36, 26, 40, 20];

export function CapabilitiesSection() {
  const [selectedFlowId, setSelectedFlowId] = useState(SCANNER_FLOWS[0].id);
  const { triggerGuidedDemo } = useSimulator();

  const activeFlow =
    SCANNER_FLOWS.find((f) => f.id === selectedFlowId) ?? SCANNER_FLOWS[0];

  const handleTryInPhone = () => {
    triggerGuidedDemo(activeFlow.phonePreset);
    document.getElementById('live-phone-stage')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  return (
    <section id="capabilities" className="section-deferred bg-[#eae4da] py-20 text-[#1b1917] sm:py-26">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Story 1: Meal & packaged food logging */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="font-mono-num text-[12.5px] text-[#c2552d]">Meal logging</p>
            <h2 className="font-serif-display mt-2 text-[38px] leading-[1.06] text-[#1b1917] sm:text-[48px]">
              Log home cooking and packaged snacks in seconds.
            </h2>
            <p className="mt-4 text-[16.5px] leading-[1.68] text-[#423d36]">
              Point your camera at a dinner plate, a barcode, or the back of a snack packet. GlycoTwin picks the right flow automatically and keeps missing nutrition details clearly marked.
            </p>

            {/* Clean interactive mode selector */}
            <div
              role="tablist"
              aria-label="Meal logging modes"
              className="mt-7 flex flex-col gap-1.5 border-t border-[#1b1917]/12 pt-5"
            >
              {SCANNER_FLOWS.map((flow) => {
                const isActive = flow.id === activeFlow.id;
                return (
                  <button
                    key={flow.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedFlowId(flow.id)}
                    className={`relative flex items-center justify-between rounded-xl px-4 py-3 text-left transition-colors ${
                      isActive ? 'text-[#f8f5ee]' : 'text-[#1b1917] hover:bg-[#f8f5ee]/70'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="scanner-route-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[#1b1917]"
                      />
                    )}
                    <span className="relative z-10 text-[15px] font-medium">{flow.label}</span>
                    <span
                      className={`relative z-10 font-mono-num text-[11.5px] ${
                        isActive ? 'text-[#e67d54]' : 'text-[#6e685f]'
                      }`}
                    >
                      {flow.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Clean benefit panel */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] border border-[#1b1917]/10 bg-[#f8f5ee] p-6 sm:p-9">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFlow.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="font-mono-num text-[12px] text-[#c2552d]">
                    {activeFlow.shortLabel}
                  </p>
                  <h3 className="font-serif-display mt-2 text-[32px] leading-[1.12] text-[#1b1917] sm:text-[38px]">
                    {activeFlow.headline}
                  </h3>
                  <p className="mt-3 text-[16px] leading-[1.68] text-[#423d36]">
                    {activeFlow.summary}
                  </p>

                  <ul className="mt-6 space-y-3.5 border-y border-[#1b1917]/10 py-5 text-[15.5px] leading-[1.6] text-[#1b1917]">
                    {activeFlow.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-3">
                        <CheckCircle2
                          className="mt-1 h-4.5 w-4.5 shrink-0 text-[#c2552d]"
                          strokeWidth={1.7}
                        />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-[14px] text-[#666057]">
                      Interactive preview available in the phone simulator above.
                    </p>
                    <button
                      type="button"
                      onClick={handleTryInPhone}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1b1917] px-5 py-2.5 text-[14px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#312d28]"
                    >
                      <span>Try in phone</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Hairline editorial rule between Meal Logging and Voice & Language */}
        <hr className="my-16 border-[#1b1917]/12 sm:my-22" />

        {/* Story 2: User focused Voice & Urdu Right to Left Experience */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="font-mono-num text-[12.5px] text-[#c2552d]">Voice and language</p>
            <h2 className="font-serif-display mt-2 text-[38px] leading-[1.06] text-[#1b1917] sm:text-[48px]">
              Speak naturally in Urdu or English.
            </h2>
            <p className="mt-4 max-w-[39rem] text-[17px] leading-[1.68] text-[#423d36]">
              Not everyone wants to type nutrition questions on a small screen. GlycoTwin lets people speak in English, Urdu, or a mix of both, reads replies aloud clearly, and mirrors the entire interface for native Urdu reading.
            </p>

            {/* User benefit grid with elevated readable body scale */}
            <div className="mt-7 rounded-2xl border border-[#1b1917]/10 bg-[#f8f5ee] p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1b1917]/10 pb-4">
                <span className="inline-flex items-center gap-2 text-[15px] font-medium text-[#1b1917]">
                  <AudioLines className="h-4.5 w-4.5 text-[#c2552d]" strokeWidth={1.7} />
                  <span>Bilingual Live Voice Coach</span>
                </span>
                <div className="flex items-end gap-1" aria-hidden="true">
                  {WAVE_BAR_HEIGHTS.map((h, i) => (
                    <motion.span
                      key={i}
                      animate={{ scaleY: [0.45, 1, 0.55] }}
                      transition={{
                        duration: 1.6 + (i % 4) * 0.25,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.08,
                      }}
                      style={{ height: `${Math.round(h * 0.45)}px`, transformOrigin: 'bottom' }}
                      className="w-[3px] rounded-full bg-[#c2552d]/70"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                {VOICE_BENEFITS.map((item) => (
                  <div key={item.title} className="space-y-1.5">
                    <p className="text-[16px] font-medium text-[#1b1917]">{item.title}</p>
                    <p className="text-[15px] leading-[1.65] text-[#423d36]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Real Android Urdu RTL capture */}
          <div className="lg:col-span-5">
            <figure className="mx-auto max-w-[336px] rounded-[28px] border border-[#1b1917]/12 bg-[#f8f5ee] p-4 shadow-[var(--shadow-md)]">
              <div className="overflow-hidden rounded-[20px] border border-[#1b1917]/15 bg-[#171513]">
                <img
                  src="./images/urdu-app-preview.webp"
                  alt="GlycoTwin mobile screen running in native right to left Urdu mode"
                  width={320}
                  height={640}
                  loading="lazy"
                  className="h-auto w-full object-cover"
                />
              </div>
              <figcaption className="mt-4 px-1">
                <p className="text-[15px] font-medium text-[#1b1917]">
                  Native Urdu experience
                </p>
                <p className="mt-1 text-[14px] leading-[1.58] text-[#423d36]">
                  Full right to left interface with translated meal logs, glucose cards, and spoken responses.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
