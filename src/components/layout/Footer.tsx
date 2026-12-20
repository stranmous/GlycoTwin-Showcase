import { ArrowUpRight, Download } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { GlycoTwinLogo } from '../brand/GlycoTwinLogo';

export function Footer() {
  return (
    <footer
      data-surface="dark"
      className="border-t border-[#f8f5ee]/10 bg-[#12100e] pt-14 pb-10 text-[#988f83]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <GlycoTwinLogo variant="on-dark" size="sm" />
            <p className="mt-3 text-[13px] leading-relaxed text-[#988f83]">
              {SITE_CONFIG.disclaimer}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 font-mono-num text-[12px] md:items-end">
            <a
              href={SITE_CONFIG.appDownload.apkUrl}
              className="inline-flex items-center gap-1.5 text-[#e67d54] transition-colors hover:text-[#f8f5ee]"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>
                Download {SITE_CONFIG.appDownload.platformLabel} ({SITE_CONFIG.appDownload.version})
              </span>
            </a>
            <a
              href={SITE_CONFIG.links.showcaseRepo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#f8f5ee] transition-colors hover:text-[#e67d54]"
            >
              <span>GitHub showcase repository</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <p>{SITE_CONFIG.institution}</p>
            <p className="text-[#787066]">{SITE_CONFIG.degree}</p>
          </div>
        </div>

        {/* Monumental editorial serif wordmark footer */}
        <div
          aria-hidden="true"
          className="font-serif-display mt-12 overflow-hidden border-t border-[#f8f5ee]/8 pt-6 text-center text-[68px] leading-[0.88] tracking-[-0.03em] text-[#f8f5ee]/[0.07] select-none sm:text-[116px] lg:text-[160px]"
        >
          GlycoTwin
        </div>
      </div>
    </footer>
  );
}
