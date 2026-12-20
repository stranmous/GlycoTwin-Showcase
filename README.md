# GlycoTwin

**A full stack AI mobile app and personalized glucose digital twin built for Pakistani diets.**

[Live Interactive Website](https://stranmous.github.io/GlycoTwin-Showcase/) · [Download Android APK](https://github.com/stranmous/GlycoTwin-Showcase/releases/tag/v1.0.0) · [Product Capabilities](#product-capabilities) · [System Architecture](#system-architecture) · [ML Benchmarks (47 Studies)](#ml-benchmarks-47-studies) · [Full Docs](#deep-dive-documentation) · [Authors](#authors--academic-supervision)

[![GlycoTwin Showcase Preview](public/images/og-preview.jpg)](https://stranmous.github.io/GlycoTwin-Showcase/)

GlycoTwin combines Pakistani meal and barcode vision, personalized two hour blood glucose forecasting, interactive What If meal simulations, and a safety guarded English and Urdu voice coach. Originating as our BS Artificial Intelligence capstone at **COMSATS University Islamabad** and backed by a **47 study offline evaluation suite**, this repository is the unified public showcase for the project: hosting the live GitHub Pages website alongside full product, architecture, and benchmark documentation (excluding private production source code).

> **Educational Use Notice:** GlycoTwin is an academic decision support and applied AI project. It is for educational use only and is not intended for medical diagnosis, treatment, or insulin dosage calculation.

---

## Product Capabilities

Standard Western diabetes trackers fail on everyday Pakistani foods, record meals passively after the fact, and lack safe bilingual Urdu support. GlycoTwin solves all three in one mobile app:

| Area | What Users Can Do |
| --- | --- |
| **4 Way Meal & Barcode Scanner (`ADR-0013`)** | Photograph cooked plates (36 Pakistani dishes anchored to FCT Pakistan & IFCT 2017), customize *doodh patti* chai sweetness (`9.9 g` milk base + sugar spoons or weighed *gur*), scan local GS1 Pakistan (`896`) barcodes via a 3 tier waterfall (encrypted saved items -> 55 bundled local SKUs -> Open Food Facts with zero PII), or snap nutrition tables for Gemini OCR + exact `Decimal` macro checks. Rejects non food photos and front of pack wrappers honestly instead of guessing calories. |
| **Two Hour What If Simulator** | Compare any logged meal against six practical adjustments side by side: portion scaling (e.g., 75% or 50%), custom carb override, dish swaps (Biryani vs. Daal and roti), split meals, added fiber, and post meal walks (explicitly disclosed as modeled assumptions). Deterministic equivalence (`BR-5`) guarantees identical inputs always yield zero delta. |
| **Observed Glucose & Insights** | Track CGM or manual readings (`20 to 600 mg/dL`) strictly separated from simulated curves. Computes time weighted Time in Range (`70 to 180 mg/dL`), sensor coverage, and enforces a 14 day coverage gate before showing GMI. Unprinted nutrition fields stay blank (`>=` totals) instead of silently defaulting to zero. |
| **Bilingual Coach & Live Voice** | Ask meal questions in English, Urdu script, or Roman Urdu using fast hybrid search (`MiniLM + BM25 + TF IDF`) wired directly into the What If simulator. Hard pre and post response safety guards (`BR-6`) intercept emergencies and refuse diagnosis or insulin dosing. Native Android Live Voice transcribes mixed speech strictly in Arabic Urdu script (never Devanagari), replies via Azure Neural TTS, and pairs with a full right to left Urdu UI. |

---

## System Architecture

```mermaid
flowchart LR
  App["Expo / React Native App\n(EN + Urdu RTL · Camera · Live Voice)"] --> GW["FastAPI Backend + Caddy HTTPS\nM4 Auth (PBKDF2 · JWT · Consent)"]
  GW --> M1["M1 Ingestion\nCGM & Meal Validation"]
  GW --> M5["M5 Nutrition & Vision\nCLIP Router · 55 PK SKUs · OCR · Chai"]
  GW --> Twin["M2 Calibration + M3 Core + M6 What If\nSciPy RK45 ODE · Optional LightGBM"]
  GW --> M7["M7 Observed Insights\nTime Weighted TIR · 14d GMI Gate"]
  GW --> M8["M8 Coach & Live Voice\nHybrid EN/UR/RU RAG · BR-6 Guards · TTS"]
  M1 --> PG[("PostgreSQL 16\nColumn Level Fernet Encryption")]
  M5 --> PG
  M7 --> PG
  Twin --> Redis[("Redis 7\nScenario Cache")]
  M8 --> Twin
```

- **Production Scale:** `116` typed Python backend files (FastAPI + SQLAlchemy Async + Alembic), `94` TypeScript mobile files (Expo SDK 51 / React Native 0.74), `74` automated backend test suites, and `8` modular backend services (`M1` to `M8`).
- **Coupled Glucose & Insulin ODE Core:** Integrates meal appearance `R_a(t) = D * k_abs^2 * t * exp(-k_abs * t)`, glucose `dG/dt = -S_i * m_walk(t) * I * (G - G_b) + R_a(t)`, and insulin `dI/dt = 0.01 * max(0, G - G_b) - 0.1 * (I - 10)` across 120 minutes (`2.70 ms` median via SciPy `RK45` in production; fixed step `RK4` in the browser simulator).
- **Security & Privacy:** Column level Fernet (`AES-128-CBC + HMAC-SHA256`) encryption for glucose, meal, and profile fields; `PBKDF2-HMAC-SHA256` (260,000 iterations) passwords; signed HS256 JWT sessions (30 min expiry); versioned Terms v1.1 consent; owner scoped private photos; and clean account deletion.
- **3 Job Production CI:** Automated OpenAPI to TypeScript contract drift checks, Ruff + mypy + pytest (`70%+` coverage floor), live PostgreSQL 16 `pg_dump` / `psql` encrypted recovery drills, and full Docker Compose end to end smoke tests on every push. Deployed on Azure with Caddy HTTPS.

<details>
<summary><strong>View M1 to M8 Backend Module Breakdown</strong></summary>

| Module | Role |
| --- | --- |
| **M1 Ingestion** | Validates manual and CGM glucose (`20 to 600 mg/dL`) and meal logs, normalizes UTC timestamps, enforces per account ownership. |
| **M2 Calibration** | Uses labeled baseline defaults until 3 eligible meal windows exist, then fits personal `(k_abs, S_i)` parameters across up to 40 prior windows. |
| **M3 Predictive Core** | Solves the 2 hour physics ODE (`< 3 ms`) alongside optional personalized LightGBM (`Twin V2 Mode A`) with explicit missingness abstention. |
| **M4 Authentication** | Handles salted password hashing, JWT sessions, versioned consent audit, column level Fernet encryption, and private media scoping. |
| **M5 Nutrition & Vision** | Routes camera inputs between cooked plates, 55 SKU Pakistani barcodes, Gemini nutrition label OCR (`Decimal` audited), and `chai.py` sweetener math. |
| **M6 What If Simulation** | Compares baseline vs. alternative meals (portion, carbs, swap, split, fiber, walk) with Redis caching and `BR-5` zero delta equivalence. |
| **M7 Observed Insights** | Summarizes Today / 7 day / 30 day recorded glucose separately from projections (time weighted TIR, coverage, 14 day GMI gate). |
| **M8 Coach & Live Voice** | Runs sub second multilingual hybrid retrieval + What If comparison tools behind deterministic `BR-6` medical guardrails and Azure Neural TTS. |

</details>

---

## ML Benchmarks (47 Studies)

All evaluations were run offline under strict leakage free participant splits (`glycotwin-eval`). Post meal **Rise MAE** (CGMacros & Shanghai T2D) and **Ambient Glucose MAE** (AI READI, no meal logs) measure distinct protocols and are never pooled.

### Project Scope Boundary

| Scope | Ownership | Status |
| --- | --- | --- |
| **Deployed Application** | Waqas Zafar (mobile, scanner UX, voice, Urdu RTL) & Arsalan Qasim (backend M1 to M8, ML, cloud) | Shipped production app |
| **Offline Research Lab (47 Studies)** | Solely owned by Arsalan Qasim | Offline evaluation (gated before production) |

### Track 1: Post Meal Glucose Rise Forecasting (LOPO, Post 48h Windows)

| Model | CGMacros Rise MAE (`45` subj · `1,132` meals) | Shanghai T2D Rise MAE (`102` subj · `2,324` meals) | Notes |
| --- | --- | --- | --- |
| **Personalized LightGBM (P1)** | **30.17 mg/dL** `[26.67, 34.41]` | **30.92 mg/dL** `[28.67, 33.34]` | **Champion** (+12 personal 48h stats; fast CPU inference) |
| Chronos 2 fine tuned + carbs | 31.95 mg/dL `[28.25, 35.92]` | 33.75 mg/dL `[31.15, 36.45]` | Best of 10 TSFM families (ties P1 on CGMacros, loses on Shanghai) |
| Global LightGBM (P0) | 32.66 mg/dL `[28.15, 37.49]` | N/A | Same tree model without personal stats |
| Chronos 2 fine tuned (no carbs) | 44.47 mg/dL | 38.59 mg/dL | Adding meal carbs cut error by `-12.53 mg/dL` on CGMacros (`8/8` wins) |
| Chronos 2 zero shot | 50.85 mg/dL | 48.71 mg/dL | Out of the box foundation model |
| Persistence baseline | 57.30 mg/dL `[50.79, 63.68]` | N/A | Carry forward baseline |

### Track 2: Large Scale AI READI Replication & Subgroup Fairness (`3,925` Subjects · `708,058` Anchors)

- **Personalization (`EXP-046`):** Personalized A1 beat Global A0 in **9/9** cohort by horizon cells across T2D, Prediabetes, and Healthy groups (`+30`, `+60`, `+120 min`), and GBDT beat Ridge at every horizon including `+30 min` (`11.03` vs. `11.50 mg/dL`).
- **Conformal Fairness Audit (`EXP-047`):** Pooled split conformal intervals looked calibrated overall (`80.0% to 80.4%` at 80% target), yet **6 of 24** subgroup cells missed by more than `+/- 5` percentage points, hiding systematic Type 2 diabetes undercoverage:

| Horizon & Target | Type 2 Diabetes Coverage | Healthy Coverage | Subgroup Gap | Avg Width |
| --- | --- | --- | --- | --- |
| `+60 min` · 80% goal | **74.3%** | 85.9% | **11.6 pts** | 47.2 mg/dL |
| `+120 min` · 80% goal | **72.3%** | 88.7% | **16.4 pts** | 57.9 mg/dL |
| `+120 min` · 90% goal | **84.7%** | 95.7% | **11.0 pts** | 83.7 mg/dL |

### Track 3 & 4: Pakistani Dish Vision & Multilingual Search

- **Pakistani Dish Recognition (`EXP-004/021/022`):** On `1,466` held out SMF images (`54` South Asian dishes), a linear head on frozen CLIP achieved **`70.8%` Top 1 / `93.8%` Top 5** (`+13.6 pts` over CLIP B/32 zero shot; weights kept strictly offline under dataset license terms). On `15` shared dishes (`414` images), open weights **GlycoCare+** scored **`45.4%` Top 1** (`43.4%` across `2,699` images), refuting its published `87.5%` claim.
- **Multilingual RAG (`EXP-040`, `180` EN/UR/RU queries):** Shipped sub second hybrid search (`MiniLM + BM25 + TF IDF`) scored **`54.62%` Recall@5** (`60.92%` EN / `52.11%` UR / `50.83%` RU). Nemotron 3.5 Rerank 1B (top 20) lifted Recall@5 to `60.39%` (`+5.8 pts`), but was kept offline due to **`~19s/query` CPU latency** and `16/180` query regressions (`49` improved / `115` unchanged / `16` regressed).

<details>
<summary><strong>View 5 Documented Engineering Failure Gates</strong></summary>

1. **`EXP-040` Retrieval Regressions (`16/180`):** Even the highest scoring reranker regressed 16 queries relative to the shipped hybrid retriever. Held back pending relevance audits.
2. **`EXP-040` CPU Latency (`~19s/query`):** Violated interactive chat latency budgets on CPU serving hardware. Kept offline.
3. **`EXP-047` T2D Conformal Undercoverage (`72.3%` vs `88.7%`):** Pooled conformal calibration systematically undercovered Type 2 diabetes cohorts. Rejected in favor of mandatory per group calibration.
4. **`EXP-008` Pre Meal Gap Cliff (`100%` window attrition):** A contiguous 60 minute CGM dropout ending at meal start caused total window attrition. Enforced explicit missingness abstention instead of silent imputation.
5. **`EXP-016` Monocular Depth Portion Failure (`59.4% to 73.7%` palao MAPE):** Three monocular depth families across two formulations failed the `<= 20%` MAPE gate. Closed vision portion estimation on evidence in favor of user confirmed weights.

</details>

<details>
<summary><strong>View Complete 47 Study Registry (EXP-001 to EXP-047)</strong></summary>

| ID | Data or Method | Outcome or Constraint |
| --- | --- | --- |
| EXP-001 | Meal model comparison on Shanghai, CGMacros and Ohio | Personalized trees led on peak rise in the two main cohorts. |
| EXP-002 | Nested participant holdout for prediction intervals | Coverage met tolerance in 16 cells. Width poorly ranked difficult meals. |
| EXP-003 | Forecast horizons from 30 to 120 minutes | Error increased with horizon. |
| EXP-004 | CLIP dish shortlist on local and SMF photos | Trained head improved top five accuracy on covered classes. |
| EXP-005 | Propagated carbohydrate measurement noise | Input error affected forecast quality. |
| EXP-006 | Multilingual retrieval | Established a graded question set and measured hybrid recall. |
| EXP-007 | Coach safety checks | Tested 64 initial scenarios with later multilingual extensions. |
| EXP-008 | Sensor gaps and timestamp perturbations | Identified 100% window attrition cliff under contiguous 60 min block gaps. |
| EXP-009 | Participant summary features | Improved peak rise MAE on Shanghai and CGMacros. |
| EXP-010 | Chronos Bolt fine tuning | Improved over zero shot on CGMacros (34.35 MAE) but lacked meal covariates. |
| EXP-011 | Post meal scoring protocol | Peak rise and exposure errors differentiated models. |
| EXP-012 | Health context features | Limited data availability constrained the comparison. |
| EXP-013 | Personalization history length | Insufficient records for a 14 day comparison on both main cohorts. |
| EXP-014 | Residual drift monitoring | Partial support for a rolling error trigger. |
| EXP-015 | Adaptive conformal intervals | Met coverage criteria in the tested settings. |
| EXP-016 | Monocular portion estimation | No candidate passed screening (59.4% to 73.7% palao MAPE); closed on evidence. |
| EXP-017 | Nutrition5k elicitation simulation | Four questions minimized error in the noisy comparison. |
| EXP-018 | Exposure uncertainty | Difficulty ranking helped; interval efficiency hypothesis failed. |
| EXP-019 | Ambient Chronos Bolt forecasts | No replacement for the existing baseline. |
| EXP-020 | Chronos 2 with future carbs | Covariates improved all 8/8 comparisons (-12.53 mg/dL on CGMacros); tied trees on CGMacros, P1 won Shanghai. |
| EXP-021 | GlycoCare+ recognition audit | Did not meet tested criteria (45.4% 15 class / 43.4% SMF vs 87.5% claim). |
| EXP-022 | SMF classification comparison | Trained head reached 93.8% top five on 1,466 held out images. |
| EXP-023 | DiaTrend long histories | Mixed outcomes with sparse long term follow up. |
| EXP-024 | DunbaaBERT retrieval | Urdu recall below the hybrid baseline. |
| EXP-025 | Walk coefficient and constants audit | Proposed effect bound remained unresolved; kept explicit hypothetical disclosure. |
| EXP-026 | Cold start phenotype defaults | Identified candidate replacements for baseline parameters. |
| EXP-027 | Volume height factor | Could not identify a pooled replacement. |
| EXP-028 | Dish density estimates | Identified a candidate density revision for daal mash. |
| EXP-029 | Chronos 3 zero shot | Did not meet the comparison criterion. |
| EXP-030 | Urdu chunking | No supported retrieval improvement. |
| EXP-031 | Additional time series candidates | No candidate advanced. Licensing constrained one option. |
| EXP-032 | T1D UOM sleep features | No clear difference. |
| EXP-033 | Timestral | Zero shot criterion failed. Fine tuning exceeded available compute. |
| EXP-034 | OpenCGM frozen features | No clear gain on either cohort. |
| EXP-035 | CGMacros meal image features | No clear gain from feature fusion. |
| EXP-036 | DOCAS alignment | Stopped at feasibility review before model execution. |
| EXP-037 | GlucoChinook masked inputs | Required data missing. No inference run. |
| EXP-038 | Insulin aware trees and DOCAS | Stopped at data eligibility check. |
| EXP-039 | GlucoPRISM embeddings | No clear gain on either cohort. |
| EXP-040 | Reranking 180 multilingual queries | Top 20 recall rose +5.8 pts (60.39%) at ~19s/query CPU; 16/180 regressed. |
| EXP-041 | Meal image residual fusion | Performed worse in the tested configuration. |
| EXP-042 | Chronos Bolt extension | Training package prepared. No model run. |
| EXP-043 | Roman Urdu reader benchmark | Completed the reader subsample only. |
| EXP-044 | TabPFN TS | Did not meet the target on CGMacros. |
| EXP-045 | Tafsut adapter | Small covariate effect did not establish an overall win. |
| EXP-046 | AI READI personalization (3,925 subjects) | Lower ambient MAE across all 9/9 cohort and horizon combinations. |
| EXP-047 | AI READI horizon and coverage audit | GBDT beat Ridge at +30m (11.03 vs 11.50); 6/24 conformal cells failed +/- 5 pt tolerance. |

</details>

---

## Deep-Dive Documentation

- **[docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md):** Full product specification, ODE equations, `ADR-0013` scanner & `chai.py` rules, Live Voice pipeline, M1 to M8 services, encryption, and CI verification.
- **[docs/BENCHMARKS.md](docs/BENCHMARKS.md):** Complete 47 study evaluation dossier with full confidence intervals, `EXP-046` 9 cell matrix, vision audit tables, and multilingual query win/tie/loss breakdowns.

### Repository Structure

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

## Authors & Academic Supervision

- **Waqas Zafar** (`waqaszafarkhan8198@gmail.com` · [GitHub](https://github.com/stranmous) · [LinkedIn](https://www.linkedin.com/in/waqas75/) · [Portfolio](https://waqas.codes))
  Expo / React Native mobile app, meal and barcode scanner UX, native Android Live Voice bridge, and Urdu RTL UI.
- **Arsalan Qasim** (`arsalanqasim400@gmail.com` · [GitHub](https://github.com/arsalanqasim) · [LinkedIn](https://www.linkedin.com/in/arsalan-qasim/) · [Portfolio](https://arsalanqasim.vercel.app/))
  Backend modules (M1 to M8), ML forecasting pipelines, 47 study evaluation suite, and cloud deployment.
- **Prof. Dr. Basit Raza** (`basit.raza@comsats.edu.pk` · [Google Scholar](https://scholar.google.com/citations?user=fshh6z8AAAAJ&hl=en))
  Professor (PhD), Department of Computer Science, COMSATS University Islamabad · Project Supervisor.
