import { ArrowDown, ArrowUpRight, Download, Play, Smartphone, Terminal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { PhoneAppShell } from '../phone/PhoneAppShell';
import { type GuidedDemoPreset, useSimulator } from '../phone/SimulatorContext';

const SIMULATOR_HIGHLIGHTS = [
  {
    figure: '2 hours',
    unit: 'projection',
    label: 'Live meal simulation',
    detail:
      'Adjust portion sizes, swap dishes, or add a short walk and watch the projected glucose curve update right away.',
  },
  {
    figure: '90+',
    unit: 'foods',
    label: 'Built for Pakistani diets',
    detail:
      'Covers everyday home dishes, doodh patti chai sweetness, local packaged snacks, and nutrition label photos.',
  },
  {
    figure: '4,000+',
    unit: 'people',
    label: 'Evaluated on public clinical data',
    detail:
      'Tested across three open glucose datasets to verify forecasting accuracy, subgroup fairness, and safety checks.',
  },
] as const;

const INLINE_DEVICE_TRIGGERS: { id: GuidedDemoPreset; label: string }[] = [
  { id: 'walk-biryani', label: '20 minute walk after Biryani' },
  { id: 'scan-barcode', label: 'Scan a local barcode' },
  { id: 'scan-chai', label: 'Adjust chai sweetness' },
  { id: 'coach-guard', label: 'Test coach safety check' },
];

export function HeroSection() {
  const { lastApiTrace, triggerGuidedDemo } = useSimulator();

  const handleInlineJump = (preset: GuidedDemoPreset) => {
    triggerGuidedDemo(preset);
    if (window.innerWidth < 1024) {
      document.getElementById('live-phone-stage')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  return (
    <section id="top" className="relative bg-[#eae4da] text-[#1b1917]">
      {/* 1. Full bleed Sunlit Travertine & Biryani Scene */}
      <div className="relative overflow-hidden">
        <picture>
          <source media="(max-width: 767px)" srcSet="./images/hero-daylight-mobile.webp" />
          <img
            src="./images/hero-daylight.webp"
            alt="Ceramic bowl of saffron chicken biryani with brass spoon on sunlit travertine stone"
            width={1600}
            height={900}
            fetchPriority="high"
            className="h-[590px] w-full object-cover object-[84%_92%] sm:h-[630px] lg:h-[700px] lg:object-[68%_center]"
          />
        </picture>

        {/* Quiet plaster light scrim so typography reads clearly on both mobile and desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#eae4da]/95 via-[#eae4da]/78 to-[#eae4da]/15 md:bg-gradient-to-r md:from-[#eae4da]/82 md:via-[#eae4da]/30 md:to-transparent lg:from-[#eae4da]/55 lg:via-[#eae4da]/14 lg:to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#eae4da] via-[#eae4da]/70 to-transparent"
        />

        {/* Calm editorial typography anchored in sunlit plaster */}
        <div className="absolute inset-0 flex items-start pt-22 sm:pt-24 md:items-center md:pt-12">
          <div className="mx-auto w-full max-w-[1280px] px-5 pb-12 sm:px-8 lg:pb-16">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[39rem]"
            >
              <h1 className="font-serif-display text-[46px] leading-[0.98] tracking-[-0.025em] text-[#1b1917] sm:text-[64px] lg:text-[78px]">
                See what a meal does to your{' '}
                <span className="italic text-[#a54420]">blood sugar.</span>
              </h1>

              <p className="mt-4 max-w-[35rem] text-[16px] leading-[1.62] text-[#2f2b26] sm:mt-5 sm:text-[18px]">
                GlycoTwin is a full stack AI mobile app and personalized glucose digital twin built for Pakistani diets. It combines dish and barcode vision, two hour glucose forecasting, interactive What If simulations, and a safety guarded English and Urdu voice coach.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
                <a
                  href="#simulator"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#1b1917] px-5 text-[14px] font-medium text-[#f8f5ee] transition-colors duration-150 hover:bg-[#312d28] sm:h-12 sm:px-5.5 sm:text-[14.5px]"
                >
                  <span>Explore live phone</span>
                  <ArrowDown className="h-4 w-4" strokeWidth={1.7} />
                </a>

                <a
                  href={SITE_CONFIG.appDownload.apkUrl}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#a54420] px-5 text-[14px] font-medium text-[#f8f5ee] transition-colors duration-150 hover:bg-[#8d3819] sm:h-12 sm:px-5.5 sm:text-[14.5px]"
                >
                  <Download className="h-4 w-4" strokeWidth={1.8} />
                  <span>Download APK</span>
                </a>

                <a
                  href="#video"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#1b1917]/20 bg-[#f8f5ee]/90 px-4.5 text-[14px] font-medium text-[#1b1917] backdrop-blur-sm transition-colors duration-150 hover:bg-[#fffcf7] sm:h-12 sm:px-5 sm:text-[14.5px]"
                >
                  <Play className="h-3.5 w-3.5 fill-current text-[#c2552d]" />
                  <span>Watch showcase film</span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 2. Rising Archival Paper Sheet: Interactive Phone & Plain Overview */}
      <div
        id="simulator"
        className="relative z-10 mx-auto -mt-10 max-w-[1280px] px-3 pb-20 sm:px-8 lg:-mt-16 lg:pb-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-[28px] border border-[#1b1917]/10 bg-[#f8f5ee] px-3.5 py-7 shadow-[var(--shadow-sheet)] sm:px-9 sm:py-11 lg:px-12 lg:py-13"
        >
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: CSS 3D Hardware Phone (authentic app teal inside) + Live API Trace */}
            <div id="live-phone-stage" className="lg:col-span-5">
              <PhoneAppShell />

              {/* High contrast live trace bar showing backend call behind each phone interaction */}
              <div className="mx-auto mt-5 max-w-[368px] rounded-2xl border border-[#1b1917]/18 bg-[#171513] px-4 py-3.5 text-[#f8f5ee]">
                <div className="flex items-center justify-between gap-2 border-b border-[#f8f5ee]/12 pb-2">
                  <span className="inline-flex items-center gap-1.5 font-mono-num text-[10.5px] font-medium text-[#cdc5b9]">
                    <Terminal className="h-3.5 w-3.5 text-[#e67d54]" strokeWidth={1.7} />
                    <span>Live request</span>
                  </span>
                  <span className="font-mono-num text-[10.5px] text-[#988f83]">
                    {lastApiTrace.moduleCode} · {lastApiTrace.latencyLabel}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={lastApiTrace.seq}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="mt-2"
                  >
                    <p className="truncate font-mono-num text-[11.5px] font-medium text-[#f8f5ee]">
                      <span className="mr-1.5 text-[#e67d54]">{lastApiTrace.method}</span>
                      {lastApiTrace.endpoint}
                    </p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#cdc5b9]">
                      {lastApiTrace.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right: Clean, natural explanation of what the simulator lets visitors test */}
            <div className="flex flex-col justify-between lg:col-span-7 lg:pt-3">
              <div>
                <p className="font-mono-num text-[12px] text-[#c2552d]">
                  Interactive app demo
                </p>
                <h2 className="font-serif-display mt-2.5 text-[36px] leading-[1.06] text-[#1b1917] sm:text-[46px]">
                  Try the app directly in your browser.
                </h2>
                <p className="mt-3.5 max-w-[36rem] text-[15.5px] leading-[1.65] text-[#4a453e]">
                  Explore all five screens of GlycoTwin right here. Log a meal, scan a local barcode, see how a short walk changes the projected glucose curve, or ask the coach a question.
                </p>

                {/* Open architectural highlight ledger */}
                <dl className="mt-9 divide-y divide-[#1b1917]/12 border-y border-[#1b1917]/12">
                  {SIMULATOR_HIGHLIGHTS.map((item) => (
                    <div
                      key={item.label}
                      className="grid gap-3 py-5 sm:grid-cols-12 sm:items-baseline"
                    >
                      <dt className="sm:col-span-5">
                        <span className="font-serif-display text-[38px] leading-none text-[#1b1917] sm:text-[44px]">
                          {item.figure}
                        </span>
                        <span className="ml-2 font-mono-num text-[12px] text-[#c2552d]">
                          {item.unit}
                        </span>
                      </dt>
                      <dd className="sm:col-span-7">
                        <p className="text-[14.5px] font-medium text-[#1b1917]">{item.label}</p>
                        <p className="mt-1 text-[13.5px] leading-relaxed text-[#4a453e]">
                          {item.detail}
                        </p>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Subtle inline quick jumps into the live phone */}
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13.5px]">
                <span className="font-mono-num text-[11.5px] text-[#6e685f]">Try inside phone:</span>
                {INLINE_DEVICE_TRIGGERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleInlineJump(item.id)}
                    className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 font-medium text-[#1b1917] transition-colors duration-150 hover:border-[#c2552d] hover:text-[#c2552d]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" strokeWidth={1.6} />
                  </button>
                ))}
              </div>

              {/* Seamless real Android APK download strip */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1b1917]/12 pt-5">
                <div className="flex items-start gap-3">
                  <Smartphone
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#a54420]"
                    strokeWidth={1.7}
                  />
                  <div>
                    <p className="text-[14px] font-medium text-[#1b1917]">
                      Install GlycoTwin on your Android phone
                    </p>
                    <p className="mt-0.5 font-mono-num text-[11.5px] text-[#6e685f]">
                      {SITE_CONFIG.appDownload.platformLabel} · {SITE_CONFIG.appDownload.version} ·{' '}
                      {SITE_CONFIG.appDownload.sizeLabel} · GitHub Release
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3.5">
                  <a
                    href={SITE_CONFIG.appDownload.apkUrl}
                    className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1b1917] px-4.5 text-[13.5px] font-medium text-[#f8f5ee] transition-colors duration-150 hover:bg-[#312d28]"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                    <span>Download APK</span>
                  </a>
                  <a
                    href={SITE_CONFIG.appDownload.releasePageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 text-[13px] font-medium text-[#1b1917] transition-colors hover:border-[#c2552d] hover:text-[#c2552d]"
                  >
                    <span>Release notes</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-70" strokeWidth={1.6} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
