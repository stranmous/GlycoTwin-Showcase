import React, { useCallback, useEffect, useState } from 'react';
import { BatteryFull, Box, Moon, RotateCcw, Smartphone, Sun, Wifi } from 'lucide-react';
import { useSimulator } from './SimulatorContext';

interface PhoneChassis3DProps {
  children: React.ReactNode;
}

export function PhoneChassis3D({ children }: PhoneChassis3DProps) {
  const { darkMode, toggleDarkMode, setActiveTab, setOverlay } = useSimulator();
  const [tiltMode, setTiltMode] = useState<'angled' | 'flat'>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 ? 'angled' : 'flat',
  );
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 2.5, ry: -7 });
  const [isInteracting, setIsInteracting] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);

    const desktopMq = window.matchMedia('(min-width: 768px)');
    const onResize = (e: MediaQueryListEvent) => {
      setTiltMode(e.matches ? 'angled' : 'flat');
    };
    desktopMq.addEventListener('change', onResize);

    return () => {
      mq.removeEventListener('change', onChange);
      desktopMq.removeEventListener('change', onResize);
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (prefersReducedMotion || tiltMode === 'flat' || isInteracting) return;
      if (e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setTilt({
        rx: Math.max(-5, Math.min(5, -ny * 4.5)),
        ry: Math.max(-10, Math.min(10, nx * 7)),
      });
    },
    [prefersReducedMotion, tiltMode, isInteracting],
  );

  const handlePointerLeave = useCallback(() => {
    setIsInteracting(false);
    if (tiltMode === 'angled') {
      setTilt({ rx: 2.5, ry: -7 });
    }
  }, [tiltMode]);

  const effectiveFlat = prefersReducedMotion || tiltMode === 'flat' || isInteracting;
  const transformStyle = effectiveFlat
    ? 'rotateX(0deg) rotateY(0deg)'
    : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`;

  const handleReset = () => {
    setOverlay(null);
    setActiveTab('dashboard');
  };

  return (
    <div className="flex flex-col items-center">
      {/* Device stage */}
      <div
        className="phone-stage relative w-full max-w-[356px] sm:max-w-[368px]"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={() => setIsInteracting(true)}
        onFocusCapture={() => setIsInteracting(true)}
      >
        {/* Warm natural floor shadow on travertine paper */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-5 left-1/2 h-8 w-[76%] -translate-x-1/2 rounded-full bg-[#1b1917]/25 blur-xl"
        />

        {/* Machined dark-slate anodized smartphone chassis (zero green on exterior) */}
        <div
          className="phone-chassis relative mx-auto rounded-[42px] bg-[#1f1d1b] p-[10px]"
          style={{
            transform: transformStyle,
            boxShadow:
              '0 36px 72px rgba(27, 25, 23, 0.28), 0 10px 24px rgba(27, 25, 23, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(0, 0, 0, 0.65)',
            border: '1px solid rgba(27, 25, 23, 0.28)',
          }}
        >
          {/* Physical side hardware buttons */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] top-[112px] h-10 w-[3px] rounded-l bg-[#3a3632]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -left-[3px] top-[162px] h-14 w-[3px] rounded-l bg-[#3a3632]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-[3px] top-[148px] h-16 w-[3px] rounded-r bg-[#3a3632]"
          />

          {/* Inner screen bezel — authentic GlycoTwin mobile UI preserved strictly inside */}
          <div
            className={`relative flex h-[636px] sm:h-[668px] flex-col overflow-hidden rounded-[32px] border transition-colors duration-200 ${
              darkMode
                ? 'border-white/10 bg-[#131816] text-[#f3f5f4]'
                : 'border-black/8 bg-[#faf7f2] text-[#14231d]'
            }`}
            style={{ contain: 'layout style paint' }}
          >
            {/* Realistic Android/Expo status bar + camera cutout */}
            <div
              className={`relative z-20 flex h-8 shrink-0 items-center justify-between px-5 text-[11px] font-medium ${
                darkMode ? 'bg-[#131816] text-[#c7d3ce]' : 'bg-[#faf7f2] text-[#35463f]'
              }`}
            >
              <span className="font-mono-num tracking-normal">11:08</span>
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full bg-[#090d0b] ring-1 ring-white/10"
              />
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <Wifi className="h-3 w-3" strokeWidth={1.75} />
                <BatteryFull className="h-3.5 w-3.5" strokeWidth={1.75} />
              </div>
            </div>

            {/* Active app viewport */}
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              {children}
            </div>

            {/* Bottom gesture pill */}
            <div
              aria-hidden="true"
              className={`flex h-4 shrink-0 items-center justify-center ${
                darkMode ? 'bg-[#19201d]' : 'bg-white'
              }`}
            >
              <span
                className={`h-1 w-24 rounded-full ${
                  darkMode ? 'bg-white/25' : 'bg-[#14231d]/20'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Warm archival hardware controls below bezel (espresso & terracotta, zero green) */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => {
            const next = tiltMode === 'angled' ? 'flat' : 'angled';
            setTiltMode(next);
            setIsInteracting(false);
            setTilt(next === 'angled' ? { rx: 2.5, ry: -7 } : { rx: 0, ry: 0 });
          }}
          className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#1b1917]/15 bg-[#fffcf7] px-3 py-1.5 text-[#1b1917] transition-colors duration-150 hover:border-[#1b1917]/30 hover:bg-[#eae4da]/60"
          aria-pressed={tiltMode === 'angled'}
        >
          {tiltMode === 'angled' ? (
            <>
              <Smartphone className="h-3.5 w-3.5 text-[#c2552d]" strokeWidth={1.6} />
              <span>Flat focus</span>
            </>
          ) : (
            <>
              <Box className="h-3.5 w-3.5 text-[#c2552d]" strokeWidth={1.6} />
              <span>3D angle</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleDarkMode}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1b1917]/15 bg-[#fffcf7] px-3 py-1.5 text-[#1b1917] transition-colors duration-150 hover:border-[#1b1917]/30 hover:bg-[#eae4da]/60"
          aria-pressed={darkMode}
        >
          {darkMode ? (
            <>
              <Sun className="h-3.5 w-3.5 text-[#c2552d]" strokeWidth={1.6} />
              <span>Light app</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-[#c2552d]" strokeWidth={1.6} />
              <span>Dark app</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#1b1917]/15 bg-[#fffcf7] px-3 py-1.5 text-[#4a453e] transition-colors duration-150 hover:border-[#1b1917]/30 hover:text-[#1b1917]"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.6} />
          <span>Dashboard</span>
        </button>
      </div>
    </div>
  );
}
