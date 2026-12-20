# GlycoTwin: Complete Product & Technical Architecture Overview

This document explains everything built and shipped in **GlycoTwin**, covering both the end user product experience and the underlying engineering architecture, without exposing the private application source code.

---

## 1. Problem Statement

Managing post meal blood glucose in Pakistan faces three practical obstacles that generic Western diabetes apps fail to solve:

1. **Local food blindness:** Everyday Pakistani dishes (chicken biryani, daal mash, roti, palao, chana chaat, doodh patti chai sweetened with sugar or *gur*) and local GS1 Pakistan (`896`) packaged snacks are poorly represented in Western nutrition databases.
2. **Passive logging without preview:** Standard trackers record meals after the fact rather than letting users preview how a meal affects glucose over the next two hours or test practical adjustments (a 75% portion, a meal swap, or a 20 minute walk) beforehand.
3. **Language and safety barriers:** Many users prefer speaking in Urdu or code switched Urdu and English rather than typing clinical queries, while unguarded AI chatbots pose serious clinical risks if they suggest insulin dosages or miss medical emergencies.

---

## 2. End User Product Capabilities

### Dashboard & Observed Glucose Tracking
- Displays the latest observed glucose reading (CGM or manual fingerstick entry validated within `20 to 600 mg/dL`) alongside daily calorie and macronutrient rings (`Carbs`, `Protein`, `Fat`, `Fiber`).
- Strictly separates **observed sensor history** from **modeled glucose projections** across the interface.
- Preserves missing nutrition values honestly (prefixing totals with `>=` when a logged meal contains unprinted fields rather than silently treating blank values as zero).

### Unified 4 Way Meal, Barcode & Label Scanner (`ADR-0013`)
- **Cooked Pakistani plates & chai math:** A CLIP scene router identifies cooked meals and shortlists likely dishes from a 36 dish Pakistani reference table anchored to national composition tables (FCT Pakistan & IFCT 2017). For *doodh patti chai*, the backend separates the base milk carbohydrates (`9.9 g` per 200 ml cup) from added sugar teaspoons (`4.2 g` per level teaspoon) or weighed *gur* (`84.5 g` carbs per 100 g).
- **3 tier local barcode waterfall:** Validates GTIN check digits before checking (1) the user's own encrypted saved packaged items, (2) a bundled offline catalog of 55 popular Pakistani SKUs (snacks, biscuits, drinks, dairy), and (3) Open Food Facts v2 with zero personal identifiers transmitted.
- **Nutrition label OCR with deterministic math checks:** When a local snack is absent from barcode databases, Gemini extracts the nutrition table and exact Python `Decimal` rules verify `kJ/kcal` conversion, Atwater macro consistency, and `sugars <= total carbs`. Unread fields stay `null`.
- **Front of pack & non food guard:** Refuses to invent calorie numbers from wrapper logos or non food images, redirecting users to flip the pack for its barcode/nutrition panel or enter weighed grams manually.

### Interactive Two Hour What If Simulator
- Lets users take any logged meal and test six practical modifications side by side against the baseline curve:
  - **Portion scaling** (e.g., 75% or 50% of a plate)
  - **Custom carbohydrate override**
  - **Meal swap** (e.g., Biryani vs. Daal and roti)
  - **Delayed split meal** (eating half now, half 30 to 60 minutes later)
  - **Added fiber / composition shift**
  - **Post meal walk** (timing, duration, and intensity, explicitly disclosed as a modeled assumption)
- Enforces deterministic equivalence (`BR-5`): identical baseline and alternative inputs always yield exact zero delta.

### Insights (Today, 7 Days, 30 Days)
- Computes time weighted CGM Time in Range (`70 to 180 mg/dL`), below/above target fractions, mean glucose, and observed sensor coverage percentage.
- Distinguishes continuous elapsed time CGM calculations from discrete manual readings and enforces a minimum 14 day coverage gate before reporting Glucose Management Indicator (GMI).

### Safety Guarded Bilingual Coach & Live Voice (English & Urdu)
- Answers nutrition and meal comparison questions in **English, Urdu script, and Roman Urdu** using a sub second hybrid retriever (MiniLM embeddings + BM25 + TF IDF) and direct calls into the What If simulation engine.
- **Hard medical guardrails (`BR-6`):** Deterministic pre and post response checks intercept emergency symptoms (hypoglycemia, DKA signs) and refuse diagnosis, medication edits, or insulin dosing before LLM generation.
- **Bidirectional Live Voice:** Captures 16 kHz mono PCM turns natively on Android, transcribes English and Pakistani Urdu strictly in Arabic Urdu script (never Devanagari) while preserving code switching, applies the same M8 safety guards, and renders spoken replies via Azure Neural TTS (`en-US-JennyNeural` and `ur-PK-UzmaNeural`).
- **Native Urdu RTL UI:** Supports full right to left layout mirroring across navigation, charts, and meal logs.

---

## 3. Core Mathematical & ML Design

### Coupled Glucose and Insulin ODE Core
The interpretable physics digital twin models meal glucose absorption and insulin mediated clearance across 120 minutes:

- Meal appearance rate: `R_a(t) = D * k_abs^2 * t * exp(-k_abs * t)`
- Glucose dynamics: `dG/dt = -S_i * m_walk(t) * I * (G - G_b) + R_a(t)`
- Insulin dynamics: `dI/dt = 0.01 * max(0, G - G_b) - 0.1 * (I - 10)`

Solved via SciPy `RK45` in production (`2.70 ms` median solve time) and fixed step `RK4` (`dt = 0.25 min`) in this browser showcase simulator.

### Personalization & Twin V2 Forecasting
- **Cold start calibration:** Uses explicitly labeled baseline defaults (`G_b`, `S_i`, `k_abs`) until 3 eligible meal windows exist, then fits personal `(k_abs, S_i)` pairs across up to 40 prior windows.
- **Optional Twin V2 Mode A path:** Adds 9 pre meal trajectory features, 12 causal as of day personal summary statistics, an `EXP-005` log normal carb corruption ensemble (`sigma = 0.248`), and `EXP-018` difficulty flagging while cleanly abstaining when pre meal sensor data is missing.

---

## 4. Production System Architecture & Engineering Rigor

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

- **Codebase Scale:** 116 typed Python backend files (FastAPI + SQLAlchemy Async + Alembic), 94 TypeScript mobile files (Expo SDK 51 / React Native 0.74), and 74 automated backend test modules.
- **Eight Modular Backend Services:**
  - `M1 Ingestion` · `M2 Calibration` · `M3 Predictive Core` · `M4 Authentication` · `M5 Nutrition & Vision` · `M6 What If Simulation` · `M7 Observed Insights` · `M8 Guarded Coach & Live Voice`
- **Security & Privacy Controls:**
  - Column level **Fernet (AES-128-CBC + HMAC-SHA256)** encryption for glucose readings, nutrition logs, saved packaged products, and metabolic profiles.
  - **PBKDF2-HMAC-SHA256** (260,000 iterations) password hashing, signed HS256 JWT sessions (30 minute expiry), versioned Terms v1.1 consent audit, owner scoped private meal photographs, and full account deletion revocation.
- **Three Job CI Verification Pipeline:**
  1. `verify`: Checks OpenAPI to TypeScript schema drift (`generate_api_types.py --check`), mobile typecheck + Node tests, Ruff, mypy, and pytest with a 70%+ coverage floor.
  2. `postgres-recovery`: Rehearses live PostgreSQL 16 `pg_dump` and `psql` restore of encrypted records on every push.
  3. `docker-smoke`: Boots the full Docker Compose stack, waits on `/ready`, registers a synthetic user, accepts Terms v1.1, and verifies encrypted meal persistence end to end.
- **Deployment:** Containerized FastAPI, PostgreSQL 16, and Redis 7 deployed on Azure with automated Caddy HTTPS termination.
