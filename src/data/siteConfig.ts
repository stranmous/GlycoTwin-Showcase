/**
 * Central site configuration and drop-in slots.
 *
 * GITHUB PAGES & SINGLE REPO SLOT:
 * Hosted at https://stranmous.github.io/GlycoTwin-Showcase/ from
 * https://github.com/stranmous/GlycoTwin-Showcase.
 */

export interface VideoChapter {
  time: string;
  seconds: number;
  label: string;
  detail: string;
}

export interface SiteConfig {
  projectName: string;
  tagline: string;
  institution: string;
  degree: string;
  links: {
    /** Unified public GitHub repository hosting this showcase site, docs, and evaluation notes */
    showcaseRepo: string;
    githubLabel: string;
  };
  appDownload: {
    version: string;
    platformLabel: string;
    sizeLabel: string;
    apkUrl: string;
    releasePageUrl: string;
  };
  video: {
    /**
     * Self-hosted web-optimized 1080p MP4 (faststart enabled, loaded only on play).
     */
    localVideoPath: string;
    /**
     * Optional YouTube or Vimeo override URL. When empty, plays `localVideoPath`.
     */
    embedUrl: string;
    durationLabel: string;
    posterPath: string;
    posterAlt: string;
    title: string;
    caption: string;
    chapters: VideoChapter[];
  };
  disclaimer: string;
}

export const SITE_CONFIG: SiteConfig = {
  projectName: 'GlycoTwin',
  tagline: 'A personalized meal and glucose digital twin built for Pakistani diets',
  institution: 'COMSATS University Islamabad',
  degree: 'BS Artificial Intelligence',
  links: {
    showcaseRepo: 'https://github.com/stranmous/GlycoTwin-Showcase',
    githubLabel: 'GitHub',
  },
  appDownload: {
    version: 'v1.0.0',
    platformLabel: 'Android APK',
    sizeLabel: '128 MB',
    apkUrl: 'https://github.com/stranmous/GlycoTwin-Showcase/releases/download/v1.0.0/GlycoTwin.apk',
    releasePageUrl: 'https://github.com/stranmous/GlycoTwin-Showcase/releases/tag/v1.0.0',
  },
  video: {
    localVideoPath: './video/glycotwin-showcase.mp4',
    embedUrl: '',
    durationLabel: '02:10',
    posterPath: './images/walkthrough-poster.webp',
    posterAlt: 'GlycoTwin horizontal showcase poster displaying live mobile app screens, meal simulation proof, and capabilities',
    title: 'GlycoTwin product walkthrough',
    caption:
      'Meal scanning, two hour glucose simulation, personal calibration, and bilingual Urdu or English coaching in one mobile app.',
    chapters: [
      {
        time: '00:00',
        seconds: 0,
        label: 'Biryani portions and post meal walk',
        detail: 'Comparing a 75% serving and a 20 minute walk after chicken biryani',
      },
      {
        time: '00:42',
        seconds: 42,
        label: 'Personal calibration and 2 hour twin',
        detail: 'Fitting personal glucose parameters and running the 120 minute model',
      },
      {
        time: '00:54',
        seconds: 54,
        label: 'Daal, roti scan and daily targets',
        detail: 'Scanning a home cooked plate, confirming 54 g carbs, and tracking daily intake',
      },
      {
        time: '01:22',
        seconds: 82,
        label: 'AI Coach, 96.1% TIR and Urdu voice',
        detail: 'Comparing lunches with the Coach, 7 day Time in Range, and Urdu voice mode',
      },
    ],
  },
  disclaimer:
    'Built at COMSATS University Islamabad as a BS Artificial Intelligence capstone and applied research showcase. Educational decision support only. Not intended for medical diagnosis, treatment, or insulin dosage calculation.',
};
