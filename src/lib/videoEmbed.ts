/**
 * Privacy-enhanced YouTube and Vimeo URL parser for the click-to-load Video Theater facade.
 * Accepts standard watch/share/embed links and returns a safe iframe src with autoplay=1.
 */

export interface ParsedVideoEmbed {
  provider: 'youtube' | 'vimeo';
  videoId: string;
  embedSrc: string;
}

export function parseVideoEmbedUrl(rawUrl: string | null | undefined): ParsedVideoEmbed | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube variants
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'youtu.be'
  ) {
    let id = '';
    if (host === 'youtu.be') {
      id = url.pathname.replace(/^\//, '').split('/')[0] ?? '';
    } else if (url.pathname === '/watch') {
      id = url.searchParams.get('v') ?? '';
    } else if (url.pathname.startsWith('/embed/')) {
      id = url.pathname.slice('/embed/'.length).split('/')[0] ?? '';
    } else if (url.pathname.startsWith('/shorts/')) {
      id = url.pathname.slice('/shorts/'.length).split('/')[0] ?? '';
    }

    if (/^[a-zA-Z0-9_-]{11}$/.test(id)) {
      return {
        provider: 'youtube',
        videoId: id,
        embedSrc: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      };
    }
    return null;
  }

  // Vimeo variants
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = url.pathname.split('/').filter(Boolean);
    const numericId = [...segments].reverse().find((seg) => /^\d{6,12}$/.test(seg));
    if (numericId) {
      return {
        provider: 'vimeo',
        videoId: numericId,
        embedSrc: `https://player.vimeo.com/video/${numericId}?autoplay=1&dnt=1`,
      };
    }
    return null;
  }

  return null;
}
