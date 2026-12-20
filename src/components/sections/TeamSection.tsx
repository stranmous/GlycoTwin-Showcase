import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Github, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { SUPERVISOR_INFO, TEAM_MEMBERS } from '../../data/team';

function CopyEmailAction({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <a
        href={`mailto:${email}`}
        className="inline-flex items-center gap-2 font-mono-num text-[14px] text-[#1b1917] transition-colors duration-150 hover:text-[#c2552d]"
      >
        <Mail className="h-4 w-4 text-[#c2552d]" strokeWidth={1.6} />
        <span>{email}</span>
      </a>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy ${email}`}
        className="inline-flex items-center gap-1 font-mono-num text-[11.5px] text-[#6e685f] transition-colors duration-150 hover:text-[#1b1917]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#c2552d]" strokeWidth={1.8} />
            <span className="text-[#c2552d]">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}

export function TeamSection() {
  return (
    <section
      id="team"
      className="section-deferred bg-[#f8f5ee] py-20 text-[#1b1917] sm:py-26"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[42rem]">
            <p className="font-mono-num text-[12px] text-[#c2552d]">
              The team · {SITE_CONFIG.institution}
            </p>
            <h2 className="font-serif-display mt-2.5 text-[42px] leading-[1.03] text-[#1b1917] sm:text-[54px]">
              The engineers behind GlycoTwin.
            </h2>
            <p className="mt-3.5 text-[16.5px] leading-[1.68] text-[#423d36]">
              Originating as our BS Artificial Intelligence capstone at COMSATS University Islamabad and maintained as our flagship engineering showcase. Reach out directly for applied AI, full stack, backend, or mobile roles.
            </p>
          </div>

          <a
            href={SITE_CONFIG.links.showcaseRepo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-[#1b1917]/20 bg-[#fffcf7] px-5 text-[14px] font-medium text-[#1b1917] transition-colors duration-150 hover:bg-[#1b1917] hover:text-[#f8f5ee] md:self-auto"
          >
            <Github className="h-4 w-4" strokeWidth={1.7} />
            <span>Showcase repository</span>
          </a>
        </div>

        {/* Open Architectural Two Column Creator Directory (zero nested boxes or pill soup) */}
        <div className="mt-12 grid border-t border-[#1b1917]/14 lg:grid-cols-2 lg:divide-x lg:divide-[#1b1917]/12">
          {TEAM_MEMBERS.map((member, idx) => (
            <article
              key={member.id}
              className={`flex flex-col justify-between py-10 ${
                idx === 0
                  ? 'border-b border-[#1b1917]/12 lg:border-b-0 lg:pr-12'
                  : 'lg:pl-12'
              }`}
            >
              <div>
                <span className="font-mono-num text-[12px] text-[#c2552d]">
                  {member.role}
                </span>

                {/* Compact Retina Portrait + Editorial Serif Name */}
                <div className="mt-4 flex items-center gap-4">
                  <img
                    src={member.avatarPath}
                    alt={member.name}
                    width={56}
                    height={56}
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-[#1b1917]/14 saturate-[0.88] contrast-[1.02]"
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif-display text-[40px] leading-[1.0] text-[#1b1917] sm:text-[48px]">
                      {member.name}
                    </h3>
                    <p className="mt-1 font-mono-num text-[12px] text-[#6e685f]">
                      {member.credential}
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-[16px] leading-[1.7] text-[#3a352f]">{member.bio}</p>

                {/* Open hairline ownership & focus ledger */}
                <dl className="mt-7 divide-y divide-[#1b1917]/10 border-y border-[#1b1917]/10 text-[14.5px]">
                  <div className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                    <dt className="font-mono-num text-[11.5px] text-[#6e685f] sm:col-span-3 sm:pt-0.5">
                      Ownership
                    </dt>
                    <dd className="leading-relaxed text-[#1b1917] sm:col-span-9">
                      {member.ownershipSummary}
                    </dd>
                  </div>
                  <div className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
                    <dt className="font-mono-num text-[11.5px] text-[#6e685f] sm:col-span-3 sm:pt-0.5">
                      Core focus
                    </dt>
                    <dd className="leading-relaxed text-[#4a453e] sm:col-span-9">
                      {member.focusLine}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Direct Contact & Action Strip */}
              <div className="mt-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <CopyEmailAction email={member.email} />

                  {member.cvAvailable && (
                    <a
                      href={member.cvPath}
                      download
                      className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1b1917] px-4.5 py-2 text-[13.5px] font-medium text-[#f8f5ee] transition-colors duration-150 hover:bg-[#312d28]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#e67d54]" strokeWidth={1.8} />
                      <span>Download CV</span>
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <a
                    href={member.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 text-[14.5px] font-medium text-[#1b1917] transition-colors duration-150 hover:border-[#c2552d] hover:text-[#c2552d]"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-4 w-4 opacity-70" strokeWidth={1.6} />
                  </a>

                  <a
                    href={member.links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 text-[14.5px] font-medium text-[#1b1917] transition-colors duration-150 hover:border-[#c2552d] hover:text-[#c2552d]"
                  >
                    <span>GitHub ({member.links.githubHandle})</span>
                    <ArrowUpRight className="h-4 w-4 opacity-70" strokeWidth={1.6} />
                  </a>

                  <a
                    href={member.links.website.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 text-[14.5px] font-medium text-[#1b1917] transition-colors duration-150 hover:border-[#c2552d] hover:text-[#c2552d]"
                  >
                    <span>{member.links.website.label}</span>
                    <ArrowUpRight className="h-4 w-4 opacity-70" strokeWidth={1.6} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Open Architectural Faculty Supervision Band */}
        <div className="grid gap-6 border-t border-[#1b1917]/14 pt-10 lg:grid-cols-12 lg:items-center">
          <div className="flex items-center gap-4 lg:col-span-5">
            <img
              src={SUPERVISOR_INFO.avatarPath}
              alt={SUPERVISOR_INFO.name}
              width={52}
              height={52}
              loading="lazy"
              className="h-13 w-13 shrink-0 rounded-full object-cover ring-1 ring-[#1b1917]/14 saturate-[0.86] contrast-[1.02]"
            />
            <div>
              <p className="font-mono-num text-[11.5px] text-[#c2552d]">Academic supervision</p>
              <h3 className="font-serif-display mt-0.5 text-[32px] leading-tight text-[#1b1917] sm:text-[36px]">
                {SUPERVISOR_INFO.name}
              </h3>
              <p className="mt-0.5 text-[14.5px] text-[#3a352f]">{SUPERVISOR_INFO.rank}</p>
              <p className="mt-0.5 font-mono-num text-[11.5px] text-[#6e685f]">
                {SUPERVISOR_INFO.institution}
              </p>
            </div>
          </div>

          <div className="space-y-3.5 lg:col-span-7 lg:pl-12">
            <p className="text-[15.5px] leading-[1.68] text-[#423d36]">{SUPERVISOR_INFO.note}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <a
                href={SUPERVISOR_INFO.scholarUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 border-b border-[#1b1917]/28 pb-0.5 text-[14.5px] font-medium text-[#1b1917] transition-colors duration-150 hover:border-[#c2552d] hover:text-[#c2552d]"
              >
                <span>Google Scholar</span>
                <ArrowUpRight className="h-4 w-4 opacity-70" strokeWidth={1.6} />
              </a>
              <CopyEmailAction email={SUPERVISOR_INFO.email} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
