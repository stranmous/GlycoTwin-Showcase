import { useEffect, useState } from 'react';
import { Download, Github, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { GlycoTwinLogo } from '../brand/GlycoTwinLogo';

const NAV_LINKS = [
  { href: '#simulator', id: 'simulator', label: 'Simulator' },
  { href: '#video', id: 'video', label: 'Walkthrough' },
  { href: '#team', id: 'team', label: 'Authors' },
  { href: '#capabilities', id: 'capabilities', label: 'Features' },
  { href: '#ml-evidence', id: 'ml-evidence', label: 'Benchmarks' },
  { href: '#architecture', id: 'architecture', label: 'Architecture' },
] as const;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    let rafId = 0;

    const evaluateNavState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 24);

      const probeY = 36;
      const darkSections = document.querySelectorAll<HTMLElement>('[data-surface="dark"]');
      let isOnDark = false;
      darkSections.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          isOnDark = true;
        }
      });
      setOverDark(isOnDark);

      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 140) {
          current = link.id;
        }
      }
      setActiveId(y < 180 ? '' : current);
    };

    const scheduleCheck = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateNavState);
      }
    };

    evaluateNavState();
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', scheduleCheck);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const headerChrome = scrolled
    ? overDark
      ? 'border-b border-[#f8f5ee]/12 bg-[#171513]/30 backdrop-blur-md backdrop-saturate-125'
      : 'border-b border-[#1b1917]/10 bg-transparent backdrop-blur-md backdrop-saturate-125'
    : 'border-b border-transparent bg-transparent';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200 ${headerChrome}`}
    >
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg focus-visible:outline-offset-4"
        >
          <GlycoTwinLogo variant={overDark ? 'on-dark' : 'on-light'} size="sm" />
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative py-1 text-[14.5px] font-semibold tracking-[-0.01em] transition-colors duration-150 ${
                  overDark
                    ? isActive
                      ? 'text-[#e67d54]'
                      : 'text-[#f8f5ee] hover:text-[#e67d54]'
                    : isActive
                      ? 'text-[#c2552d]'
                      : 'text-[#1b1917] hover:text-[#c2552d]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={SITE_CONFIG.appDownload.apkUrl}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-semibold transition-colors duration-150 ${
              overDark
                ? 'border-[#f8f5ee]/25 bg-[#171513]/40 text-[#f8f5ee] hover:border-[#e67d54] hover:text-[#e67d54]'
                : 'border-[#1b1917]/22 bg-[#f8f5ee]/65 text-[#1b1917] hover:border-[#a54420] hover:text-[#a54420]'
            }`}
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>Download APK</span>
          </a>

          <a
            href={SITE_CONFIG.links.showcaseRepo}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-150 ${
              overDark
                ? 'bg-[#f8f5ee] text-[#171513] hover:bg-[#eae4da]'
                : 'bg-[#1b1917] text-[#f8f5ee] hover:bg-[#312d28]'
            }`}
          >
            <Github className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{SITE_CONFIG.links.githubLabel}</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((o) => !o)}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
            overDark
              ? 'border-[#f8f5ee]/25 bg-[#171513]/35 text-[#f8f5ee]'
              : 'border-[#1b1917]/20 bg-[#f8f5ee]/40 text-[#1b1917]'
          } backdrop-blur-sm`}
        >
          {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          className={`border-t px-5 py-4 backdrop-blur-xl lg:hidden ${
            overDark
              ? 'border-[#f8f5ee]/12 bg-[#171513]/94 text-[#f8f5ee]'
              : 'border-[#1b1917]/10 bg-[#f8f5ee]/94 text-[#1b1917]'
          }`}
        >
          <nav aria-label="Mobile primary" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2.5 text-[15.5px] font-semibold transition-colors ${
                    overDark
                      ? isActive
                        ? 'bg-white/10 text-[#e67d54]'
                        : 'text-[#f8f5ee] hover:bg-white/8'
                      : isActive
                        ? 'bg-[#eae4da]/80 text-[#c2552d]'
                        : 'text-[#1b1917] hover:bg-[#eae4da]/70'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <div
              className={`mt-3 flex flex-wrap items-center gap-2.5 border-t pt-3 ${
                overDark ? 'border-[#f8f5ee]/12' : 'border-[#1b1917]/10'
              }`}
            >
              <a
                href={SITE_CONFIG.appDownload.apkUrl}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 rounded-full bg-[#a54420] px-4 py-2 text-[13.5px] font-semibold text-[#f8f5ee]"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>Download APK</span>
              </a>
              <a
                href={SITE_CONFIG.links.showcaseRepo}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileOpen(false)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold ${
                  overDark
                    ? 'bg-[#f8f5ee] text-[#171513]'
                    : 'bg-[#1b1917] text-[#f8f5ee]'
                }`}
              >
                <Github className="h-3.5 w-3.5" />
                <span>{SITE_CONFIG.links.githubLabel}</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
