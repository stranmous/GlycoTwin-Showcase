/**
 * Engineers, academic supervision, and direct contact directory.
 * Ordered frontend/mobile first (Waqas Zafar), followed by backend/ML (Arsalan Qasim).
 */

export interface TeamMember {
  id: string;
  name: string;
  credential: string;
  role: string;
  ownershipSummary: string;
  focusLine: string;
  bio: string;
  avatarPath: string;
  email: string;
  links: {
    linkedin: string;
    github: string;
    githubHandle: string;
    website: { label: string; url: string };
  };
  cvPath: string;
  cvAvailable: boolean;
}

export interface SupervisorInfo {
  name: string;
  rank: string;
  department: string;
  institution: string;
  note: string;
  avatarPath: string;
  email: string;
  scholarUrl: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'waqas-zafar',
    name: 'Waqas Zafar',
    credential: 'BS Artificial Intelligence · COMSATS University Islamabad',
    role: 'Applied AI, Mobile Client & Full Stack Engineering',
    ownershipSummary: 'Expo / React Native client, meal and barcode scanner UX, native live voice bridge, and Urdu RTL UI.',
    focusLine: 'React Native & TypeScript · Camera, Barcode & Label UX · Bilingual Live Voice · Full Stack Applied AI',
    bio: 'Applied AI and full stack engineer building intelligent mobile apps and reliable backend integrations. Built GlycoTwin’s cross platform mobile experience, interactive What If charts, Pakistani meal and barcode scanner workflow, native voice bridge, and full Urdu right to left layout.',
    avatarPath: './images/waqas.webp',
    email: 'waqaszafarkhan8198@gmail.com',
    links: {
      linkedin: 'https://www.linkedin.com/in/waqas75/',
      github: 'https://github.com/stranmous',
      githubHandle: 'stranmous',
      website: { label: 'waqas.codes', url: 'https://waqas.codes' },
    },
    cvPath: './docs/waqas-zafar-cv.pdf',
    cvAvailable: true,
  },
  {
    id: 'arsalan-qasim',
    name: 'Arsalan Qasim',
    credential: 'BS Artificial Intelligence · COMSATS University Islamabad',
    role: 'Backend Systems, ML Forecasting & Evaluation',
    ownershipSummary: 'Backend services (M1 to M8), forecasting pipelines, 47 study evaluation suite, and cloud deployment.',
    focusLine: 'FastAPI & PostgreSQL · Glucose Forecasting & ODE Core · Multilingual Search & Safety · Azure & Docker',
    bio: 'AI and backend engineer focused on scientific ML evaluation, physiological modeling, and production Python systems. Architected GlycoTwin’s FastAPI backend, encrypted storage, forecasting engines, and the 47 study benchmark suite across CGMacros, Shanghai T2D, and AI READI.',
    avatarPath: './images/arsalan.webp',
    email: 'arsalanqasim400@gmail.com',
    links: {
      linkedin: 'https://www.linkedin.com/in/arsalan-qasim/',
      github: 'https://github.com/arsalanqasim',
      githubHandle: 'arsalanqasim',
      website: { label: 'arsalanqasim.vercel.app', url: 'https://arsalanqasim.vercel.app/' },
    },
    cvPath: './docs/arsalan-qasim-cv.pdf',
    cvAvailable: true,
  },
];

export const SUPERVISOR_INFO: SupervisorInfo = {
  name: 'Prof. Dr. Basit Raza',
  rank: 'Professor (PhD), Department of Computer Science',
  department: 'Artificial Intelligence, Data Science & Medical Imaging',
  institution: 'COMSATS University Islamabad',
  note: 'Supervised GlycoTwin from initial scoping through clinical safety boundaries and disciplined baseline evaluation.',
  avatarPath: './images/basit.webp',
  email: 'basit.raza@comsats.edu.pk',
  scholarUrl: 'https://scholar.google.com/citations?user=fshh6z8AAAAJ&hl=en',
};
