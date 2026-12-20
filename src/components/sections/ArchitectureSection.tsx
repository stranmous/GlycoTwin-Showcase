import { useState } from 'react';
import { CheckCircle2, Server } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BACKEND_MODULES, CODEBASE_SCALE, TECH_STACK_GROUPS } from '../../data/architecture';

export function ArchitectureSection() {
  const [selectedCode, setSelectedCode] = useState<string>(BACKEND_MODULES[2].code);

  const activeModule =
    BACKEND_MODULES.find((m) => m.code === selectedCode) ?? BACKEND_MODULES[0];

  return (
    <section
      id="architecture"
      className="section-deferred bg-[#eae4da] py-20 text-[#1b1917] sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="max-w-[44rem]">
          <p className="font-mono-num text-[12px] text-[#c2552d]">System architecture</p>
          <h2 className="font-serif-display mt-2 text-[38px] leading-[1.06] text-[#1b1917] sm:text-[48px]">
            Eight backend services powering one mobile app.
          </h2>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#423d36]">
            A typed FastAPI backend connects eight focused modules to our Expo and React Native client, keeping observed glucose records, meal scanning, forecasting, and safety checks cleanly separated.
          </p>
        </div>

        {/* Codebase Scale Strip */}
        <dl className="mt-10 grid gap-6 border-y border-[#1b1917]/14 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {CODEBASE_SCALE.map((stat) => (
            <div key={stat.label}>
              <dt className="font-serif-display text-[42px] leading-none text-[#1b1917]">
                {stat.value}
              </dt>
              <dd className="mt-2">
                <p className="text-[14.5px] font-medium text-[#1b1917]">{stat.label}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-[#4a453e]">{stat.detail}</p>
              </dd>
            </div>
          ))}
        </dl>

        {/* Interactive M1 to M8 Module Blueprint */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2 font-mono-num text-[12px] text-[#4a453e]">
              <Server className="h-4 w-4 text-[#c2552d]" strokeWidth={1.6} />
              <span>Select module (M1 to M8)</span>
            </div>

            <div
              role="tablist"
              aria-label="Backend modules M1 through M8"
              className="mt-3.5 grid grid-cols-2 gap-2"
            >
              {BACKEND_MODULES.map((mod) => {
                const isActive = mod.code === activeModule.code;
                return (
                  <button
                    key={mod.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedCode(mod.code)}
                    className={`relative rounded-xl border px-3.5 py-3 text-left transition-colors ${
                      isActive
                        ? 'border-[#1b1917] text-[#f8f5ee]'
                        : 'border-[#1b1917]/12 bg-[#f8f5ee] text-[#1b1917] hover:bg-[#fffcf7]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="backend-module-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-xl bg-[#1b1917]"
                      />
                    )}
                    <span className="relative z-10 block font-mono-num text-[11px] font-medium opacity-75">
                      {mod.code} · {mod.group}
                    </span>
                    <span className="relative z-10 mt-0.5 block text-[13.5px] font-medium">
                      {mod.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-[24px] border border-[#1b1917]/10 bg-[#f8f5ee] p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeModule.code}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b1917]/10 pb-4">
                    <span className="font-mono-num text-[12px] font-medium text-[#c2552d]">
                      {activeModule.code} · {activeModule.group}
                    </span>
                    <span className="font-mono-num text-[11.5px] text-[#6e685f]">
                      {activeModule.keyFiles}
                    </span>
                  </div>

                  <h3 className="font-serif-display mt-5 text-[34px] leading-tight text-[#1b1917]">
                    {activeModule.name}
                  </h3>
                  <p className="mt-2.5 text-[15.5px] leading-relaxed text-[#423d36]">
                    {activeModule.summary}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-[#1b1917]/10 pt-5 text-[14.5px] leading-relaxed text-[#1b1917]">
                    {activeModule.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#c2552d]"
                          strokeWidth={1.7}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Boxless Technology Stack Colophon logically paired with System Architecture */}
        <div className="mt-14 border-t border-[#1b1917]/14 pt-10">
          <p className="font-mono-num text-[12px] text-[#6e685f]">Technology stack</p>
          <div className="mt-5 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_STACK_GROUPS.map((group) => (
              <div key={group.category}>
                <h3 className="text-[14.5px] font-medium text-[#1b1917]">{group.category}</h3>
                <p className="mt-2 font-mono-num text-[12.5px] leading-[1.8] text-[#4a453e]">
                  {group.items.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
