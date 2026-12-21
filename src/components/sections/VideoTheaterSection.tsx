import { useEffect, useRef, useState } from 'react';
import { Play, Smartphone } from 'lucide-react';
import { SITE_CONFIG } from '../../data/siteConfig';
import { parseVideoEmbedUrl } from '../../lib/videoEmbed';

export function VideoTheaterSection() {
  const [activated, setActivated] = useState(false);
  const [pendingSeek, setPendingSeek] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const parsedEmbed = parseVideoEmbedUrl(SITE_CONFIG.video.embedUrl);
  const localVideoSrc = SITE_CONFIG.video.localVideoPath.trim();
  const hasPlayableVideo = Boolean(parsedEmbed || localVideoSrc);

  useEffect(() => {
    if (!activated || pendingSeek === null) return;
    const el = videoRef.current;
    if (!el) return;

    const applySeek = () => {
      el.currentTime = pendingSeek;
      void el.play().catch(() => {
        // Browser may require explicit playback control if muted state changes
      });
      setPendingSeek(null);
    };

    if (el.readyState >= 1) {
      applySeek();
      return;
    }

    el.addEventListener('loadedmetadata', applySeek, { once: true });
    return () => el.removeEventListener('loadedmetadata', applySeek);
  }, [activated, pendingSeek]);

  const handleChapterJump = (seconds: number) => {
    if (!localVideoSrc) {
      if (parsedEmbed) setActivated(true);
      return;
    }
    if (activated && videoRef.current) {
      videoRef.current.currentTime = seconds;
      void videoRef.current.play().catch(() => {});
    } else {
      setPendingSeek(seconds);
      setActivated(true);
    }
  };

  const activeChapterIndex = activated && localVideoSrc
    ? SITE_CONFIG.video.chapters.reduce(
        (acc, ch, idx) => (currentTime >= ch.seconds ? idx : acc),
        0,
      )
    : -1;

  return (
    <section
      id="video"
      data-surface="dark"
      className="section-deferred bg-[#171513] py-20 text-[#f8f5ee] sm:py-26"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-[38rem]">
            <p className="font-mono-num text-[12px] text-[#e67d54]">
              Product walkthrough · {SITE_CONFIG.video.durationLabel}
            </p>
            <h2 className="font-serif-display mt-2 text-[38px] leading-[1.06] text-[#f8f5ee] sm:text-[48px]">
              Watch the full product walkthrough
            </h2>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#cdc5b9]">
              {SITE_CONFIG.video.caption}
            </p>
          </div>
          <p className="font-mono-num text-[12px] text-[#988f83]">
            Loads video only when you press play
          </p>
        </div>

        {/* 16:9 Espresso Cinema Frame */}
        <div className="mt-9 overflow-hidden rounded-[22px] border border-[#f8f5ee]/12 bg-[#0f0e0c]">
          <div className="relative aspect-video w-full">
            {activated && parsedEmbed ? (
              <iframe
                src={parsedEmbed.embedSrc}
                title={SITE_CONFIG.video.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : activated && localVideoSrc ? (
              <video
                ref={videoRef}
                src={localVideoSrc}
                poster={SITE_CONFIG.video.posterPath}
                controls
                autoPlay
                playsInline
                preload="metadata"
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                aria-label={SITE_CONFIG.video.title}
                className="h-full w-full bg-black object-contain"
              />
            ) : (
              <div className="relative h-full w-full bg-[#141210]">
                <img
                  src={SITE_CONFIG.video.posterPath}
                  alt={SITE_CONFIG.video.posterAlt}
                  width={1800}
                  height={1200}
                  loading="lazy"
                  className="h-full w-full object-contain opacity-75"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(23,21,19,0.68)_0%,rgba(23,21,19,0.28)_50%,rgba(23,21,19,0.52)_100%)]"
                />

                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  {hasPlayableVideo ? (
                    <button
                      type="button"
                      onClick={() => setActivated(true)}
                      aria-label={`Play ${SITE_CONFIG.video.title} (${SITE_CONFIG.video.durationLabel})`}
                      className="group inline-flex flex-col items-center gap-4 focus-visible:outline-offset-4"
                    >
                      <span className="flex h-18 w-18 items-center justify-center rounded-full bg-[#f8f5ee] text-[#171513] shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="ml-1 h-7 w-7 fill-current text-[#c2552d]" />
                      </span>
                      <span className="rounded-full border border-[#f8f5ee]/20 bg-[#171513]/85 px-4 py-1.5 font-mono-num text-[12px] text-[#f8f5ee] backdrop-blur-xs">
                        Play showcase video · {SITE_CONFIG.video.durationLabel}
                      </span>
                    </button>
                  ) : (
                    <div className="max-w-lg rounded-2xl border border-[#f8f5ee]/16 bg-[#171513]/88 px-6 py-6 backdrop-blur-md">
                      <p className="font-mono-num text-[11.5px] text-[#e67d54]">
                        Walkthrough preview
                      </p>
                      <h3 className="font-serif-display mt-1.5 text-[28px] leading-tight text-[#f8f5ee]">
                        {SITE_CONFIG.video.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-[#cdc5b9]">
                        Full narrated walkthrough coming soon. Every screen covered below is already live and interactive in the phone simulator above.
                      </p>
                      <a
                        href="#simulator"
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#f8f5ee] px-5 py-2.5 text-[13.5px] font-medium text-[#171513] transition-colors hover:bg-[#e5ded3]"
                      >
                        <Smartphone className="h-4 w-4 text-[#c2552d]" strokeWidth={1.6} />
                        <span>Open interactive phone</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactive hairline chapter strip — click any chapter to play from that timestamp */}
        <ol className="mt-8 grid gap-4 border-t border-[#f8f5ee]/14 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {SITE_CONFIG.video.chapters.map((chapter, idx) => {
            const isActive = idx === activeChapterIndex;
            return (
              <li key={chapter.time}>
                <button
                  type="button"
                  onClick={() => handleChapterJump(chapter.seconds)}
                  className={`group w-full rounded-xl p-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[#f8f5ee]/10'
                      : 'hover:bg-[#f8f5ee]/[0.06]'
                  }`}
                >
                  <span className="font-mono-num text-[12px] text-[#e67d54]">{chapter.time}</span>
                  <p className="mt-0.5 text-[14.5px] font-medium text-[#f8f5ee] transition-colors group-hover:text-[#e67d54]">
                    {chapter.label}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[#988f83]">{chapter.detail}</p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
