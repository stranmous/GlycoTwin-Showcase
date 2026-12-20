# GlycoTwin

**A full stack AI mobile app and personalized glucose digital twin built for Pakistani diets.**

**Live Showcase Website:** [stranmous.github.io/GlycoTwin-Showcase](https://stranmous.github.io/GlycoTwin-Showcase/)

GlycoTwin combines Pakistani meal and barcode vision, personalized two hour blood glucose forecasting, interactive What If meal simulations, and a safety guarded English and Urdu voice coach. Originating as our BS Artificial Intelligence capstone at COMSATS University Islamabad and expanded through a 47 study evaluation suite, this repository serves as the single public showcase for the project: hosting the live interactive GitHub Pages website alongside complete non technical and technical documentation (excluding private production source code).

> **Educational Use Notice:** GlycoTwin is an academic decision support and applied AI project. It is for educational use only and is not intended for medical diagnosis, treatment, or insulin dosage calculation.

---

## What Is Inside This Showcase Repository

| Resource | What It Covers |
| --- | --- |
| **Interactive Showcase Website (`src/`, GitHub Pages)** | Live 5 screen phone simulator running the glucose and insulin ODE solver in TypeScript, local GS1 Pakistan barcode and chai pricing flows, product walkthrough player, interactive benchmark explorer, downloadable CVs, and team contact directory |
| **[Product & Technical Overview](docs/PROJECT_OVERVIEW.md)** | Everything built and shipped across the production app: end user features, system architecture diagram, ODE math, `ADR-0013` 4 way scanner, bidirectional Urdu/English voice, M1 to M8 modules, Fernet/PBKDF2 security, and 3 job CI verification |
| **[47 Study ML Evaluation Dossier](docs/BENCHMARKS.md)** | Complete verified metrics from `glycotwin-eval`: CGMacros & Shanghai T2D LOPO vs. 10 TSFMs, AI READI (3,925 subjects / 708,058 anchors) & conformal fairness audit, Pakistani dish vision & `GlycoCare+` audit, 180 query multilingual RAG latency, 5 failure gates, and all 47 studies (`EXP-001` to `EXP-047`) |

---

## Headline Highlights

- **Meal & Barcode Scanning (`ADR-0013`):** 36 cooked Pakistani dishes, dedicated *doodh patti* chai math (milk base + sugar spoons or weighed *gur*), 3 tier barcode waterfall with 55 bundled local SKUs, Gemini nutrition label OCR with exact decimal validation, and non food rejection.
- **Two Hour What If Simulation:** Integrates a coupled glucose and insulin ODE in under 3 ms (SciPy RK45 in production, RK4 in browser) to compare portion cuts, dish swaps, split meals, fiber changes, and post meal walks.
- **Bilingual Coach & Live Voice:** Fast hybrid English/Urdu/Roman Urdu search with hard pre and post response medical guardrails (`BR-6`), Arabic script Urdu voice transcription, Azure Neural TTS playback, and native right to left Urdu UI.
- **Verified Forecasting & Fairness:** Personalized LightGBM achieved `30.17 mg/dL` (CGMacros) and `30.92 mg/dL` (Shanghai T2D) Rise MAE, tying or beating 10 time series foundation model families; large scale `AI READI` testing (`708,058` anchors) uncovered a `16.4 pt` T2D vs. Healthy conformal undercoverage gap (`72.3%` vs. `88.7%`).

---

## Repository Structure

```text
.
├── .github/workflows/deploy-pages.yml  # Automated test, build, and GitHub Pages deploy
├── docs/
│   ├── PROJECT_OVERVIEW.md             # End user product + technical system architecture
│   └── BENCHMARKS.md                   # Complete 47 study verified ML evaluation dossier
├── public/
│   ├── docs/                           # Downloadable author CVs (PDF)
│   ├── images/                         # Optimized WebP showcase photography, portraits, and OG card
│   └── video/                          # Web optimized 1080p product walkthrough (faststart MP4)
├── src/
│   ├── components/phone/               # Interactive 5 tab CSS 3D mobile simulator
│   ├── components/sections/            # Hero, walkthrough, authors, features, benchmarks, architecture
│   ├── data/                           # Verified benchmark aggregates, architecture, team, seed state
│   └── lib/                            # Browser RK4 ODE solver, safety guarded coach engine, tests
├── index.html                          # Metadata, typography, and OpenGraph social cards
├── LICENSE                             # MIT license for showcase code and documentation
└── vite.config.ts                      # Static build configured with base: './' for GitHub Pages
```

---

## Privacy, Licensing & Scope Boundary

This public showcase repository intentionally excludes:

- **Private production source code and secrets:** Only architectural specifications, sanitized API shapes, and a standalone browser simulation are published here.
- **Patient level clinical data:** Every reported benchmark metric is an aggregate summary computed offline; zero raw patient rows or private user logs are included.
- **License restricted model weights:** Trained South Asian food classifier weights stay strictly offline to comply with upstream dataset licensing terms.

---

## Running & Publishing to GitHub Pages

```bash
npm install
npm test         # Run ODE solver, Coach guard, video embed, and metrics integrity tests
npm run dev      # Start local dev server
npm run build    # Typecheck and generate static dist/ (configured with base: './')
```

To host live on GitHub Pages:
1. Push to `main` and set **Settings -> Pages -> Source: GitHub Actions** to deploy automatically via `.github/workflows/deploy-pages.yml` to `https://stranmous.github.io/GlycoTwin-Showcase/`.
2. Optional: paste a YouTube or Vimeo link into `SITE_CONFIG.video.embedUrl` in `src/data/siteConfig.ts` if you ever prefer an external player over the built in `public/video/glycotwin-showcase.mp4`.

---

## Authors & Academic Supervision

- **Waqas Zafar** (`waqaszafarkhan8198@gmail.com` · [GitHub](https://github.com/stranmous) · [LinkedIn](https://www.linkedin.com/in/waqas75/) · [Portfolio](https://waqas.codes))
  Expo / React Native mobile app, meal/barcode scanner UX, native Android Live Voice bridge, and Urdu RTL UI.
- **Arsalan Qasim** (`arsalanqasim400@gmail.com` · [GitHub](https://github.com/arsalanqasim) · [LinkedIn](https://www.linkedin.com/in/arsalan-qasim/) · [Portfolio](https://arsalanqasim.vercel.app/))
  Backend modules (M1 to M8), ML forecasting pipelines, 47 study evaluation suite, and cloud deployment.
- **Prof. Dr. Basit Raza** (`basit.raza@comsats.edu.pk` · [Google Scholar](https://scholar.google.com/citations?user=fshh6z8AAAAJ&hl=en))
  Professor (PhD), Department of Computer Science, COMSATS University Islamabad · Project Supervisor.
