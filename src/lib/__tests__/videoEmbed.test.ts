import { describe, expect, it } from 'vitest';
import { parseVideoEmbedUrl } from '../videoEmbed';

describe('parseVideoEmbedUrl', () => {
  it('parses standard YouTube, youtu.be, and Shorts URLs into youtube-nocookie embeds', () => {
    expect(parseVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')?.embedSrc).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&modestbranding=1',
    );
    expect(parseVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ')?.videoId).toBe('dQw4w9WgXcQ');
    expect(parseVideoEmbedUrl('https://youtube.com/shorts/dQw4w9WgXcQ')?.provider).toBe('youtube');
  });

  it('parses Vimeo URLs into privacy-enabled player embeds', () => {
    const parsed = parseVideoEmbedUrl('https://vimeo.com/123456789');
    expect(parsed?.provider).toBe('vimeo');
    expect(parsed?.embedSrc).toBe('https://player.vimeo.com/video/123456789?autoplay=1&dnt=1');
  });

  it('returns null safely for empty or unsupported URLs', () => {
    expect(parseVideoEmbedUrl('')).toBeNull();
    expect(parseVideoEmbedUrl('not-a-url')).toBeNull();
    expect(parseVideoEmbedUrl('https://example.com/video.mp4')).toBeNull();
  });
});
