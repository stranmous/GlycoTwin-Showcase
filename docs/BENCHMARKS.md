# GlycoTwin Verified ML Evaluation Dossier (47 Offline Studies)

This document consolidates the complete verified benchmark results and 47 study audit trail from the offline evaluation lab (`glycotwin-eval`). Zero patient rows, zero private query logs, and zero license restricted model weights are included.

---

## Project Scope Boundary

| Scope | Ownership | What Is Included | Status |
| --- | --- | --- | --- |
| **Deployed Application** | Arsalan Qasim (backend, ML, cloud) & Waqas Zafar (mobile, scanner UX, voice, Urdu RTL) | FastAPI M1 to M8 services, Expo/React Native client, unified meal & 55 SKU barcode scanner, RK45 physics digital twin, hybrid EN/UR/RU coach & Live Voice, Dockerized Azure deployment | Shipped application |
| **Offline Research Lab (47 Studies)** | Solely owned by Arsalan Qasim | Strict LOPO meal forecasting across CGMacros & Shanghai T2D, 10 TSFM families benchmarked, AI READI 3,925 subject scale & conformal fairness audit, 180 query multilingual reranking & CPU latency studies, Pakistani dish vision audits, and 5 structured failure analyses | Offline research (gated before production) |

> **Protocol Note:** Post meal **Rise MAE** (CGMacros & Shanghai T2D) and **Ambient Glucose MAE** (AI READI, no meal logs) measure distinct prediction targets under different evaluation protocols and are never pooled together.

---

## Track 1: Post Meal Glucose Rise Forecasting (LOPO, Post 48h Windows)

### CGMacros (45 participants, 1,132 meal windows, known carbs, 5 min CGM)

| Model | Rise MAE (mg/dL) | 95% CI | iAUC120 | Peak Time (min) | Notes |
| --- | --- | --- | --- | --- | --- |
| **Personalized LightGBM (P1)** | **30.17** | [26.67, 34.41] | 1898.8 | 40.0 | **Champion** (+12 48h personal stats) |
| Chronos 2 fine tuned + carb | 31.95 | [28.25, 35.92] | N/A | 42.0 | Best TSFM; paired delta vs P1: +1.78 [-1.00, +4.57] (tie) |
| Global LightGBM (P0) | 32.66 | [28.15, 37.49] | 2115.9 | N/A | Ablation without personal stats |
| Chronos Bolt small fine tuned | 34.35 | N/A | N/A | N/A | EXP-010, no carb covariate |
| Ridge regression | 37.66 | [31.59, 43.67] | 2219.9 | 95.9 | Linear baseline |
| Chronos 2 fine tuned (no carb) | 44.47 | N/A | N/A | N/A | EXP-020, no covariate |
| Chronos 2 zero shot + carb | 48.67 | N/A | N/A | N/A | EXP-020, zero shot covariate |
| Chronos 2 zero shot | 50.85 | N/A | N/A | N/A | EXP-020, no covariate |
| Persistence | 57.30 | [50.79, 63.68] | 3002.4 | 84.1 | Carry forward baseline |

### Shanghai T2D (102 participants, 2,324 meal windows, estimated carbs, 15 min CGM)

| Model | Rise MAE (mg/dL) | 95% CI | iAUC120 | Peak Time (min) | Notes |
| --- | --- | --- | --- | --- | --- |
| **Personalized LightGBM (P1)** | **30.92** | [28.67, 33.34] | 1995.7 | 47.6 | **Champion** (+12 48h personal stats) |
| Chronos 2 fine tuned + carb | 33.75 | [31.15, 36.45] | N/A | N/A | Best TSFM; paired delta vs P1: +2.82 [+1.23, +4.47] (P1 better) |
| Chronos 2 fine tuned (no carb) | 38.59 | N/A | N/A | N/A | EXP-020, no covariate |
| Chronos 2 zero shot + carb | 47.25 | N/A | N/A | N/A | EXP-020, zero shot covariate |
| Chronos 2 zero shot | 48.71 | N/A | N/A | N/A | EXP-020, no covariate |

**10 TSFM Families Synthesis (`EXP-010/019/020/029/031/033/044/045`):** Adding known future carb covariates drove 8/8 significant gains in `EXP-020` (`-12.53 mg/dL` on CGMacros vs. fine tuned without carbs), yet local personalized LightGBM remained champion on both cohorts.

---

## Track 2: AI READI Scale Replication & Split Conformal Fairness (`EXP-046`, `EXP-047`)

- **Scale:** 3,925 subjects / 708,058 ambient anchors (1,737 T2D / 311,757; 1,036 Prediabetes / 187,401; 1,152 Healthy / 208,900; `$0.10` Azure VM run).
- **Horizon Rule (`EXP-047`):** GBDT beat Ridge at every horizon including `+30 min` (`11.03` vs. `11.50 mg/dL`, delta `+0.474 [0.448, 0.500]`).

### EXP-046 Ambient Personalization (9/9 Significant Cells)

| Horizon | Cohort | Global A0 (mg/dL) | Personal A1 (mg/dL) | Persistence (mg/dL) | Delta (A1 - A0) [95% CI] |
| --- | --- | --- | --- | --- | --- |
| +30 min | T2D | 12.28 | 12.11 | 13.22 | -0.172 [-0.197, -0.148] |
| +30 min | Prediabetes | 10.51 | 10.38 | 11.43 | -0.130 [-0.159, -0.101] |
| +30 min | Healthy | 10.08 | 9.99 | 11.15 | -0.091 [-0.116, -0.066] |
| +60 min | T2D | 18.45 | 17.86 | 19.81 | -0.585 [-0.645, -0.525] |
| +60 min | Prediabetes | 14.18 | 13.86 | 15.73 | -0.322 [-0.383, -0.259] |
| +60 min | Healthy | 12.67 | 12.47 | 14.43 | -0.192 [-0.239, -0.145] |
| +120 min | T2D | 24.37 | 22.99 | 27.18 | -1.387 [-1.507, -1.266] |
| +120 min | Prediabetes | 16.60 | 16.02 | 19.73 | -0.578 [-0.683, -0.471] |
| +120 min | Healthy | 14.23 | 13.93 | 17.24 | -0.304 [-0.376, -0.232] |

### EXP-047 Split Conformal Subgroup Fairness Audit
Pooled split conformal coverage looked nominal overall (`80.0% to 80.4%` at 80% target; `89.9% to 90.2%` at 90% target), yet **6 of 24** cohort by horizon by target cells fell outside `+/- 5` percentage points:

| Horizon | Target | T2D Coverage | Healthy Coverage | Subgroup Gap | Avg Width (mg/dL) |
| --- | --- | --- | --- | --- | --- |
| +60 min | 80% | 74.3% | 85.9% | 11.6 pts | 47.2 |
| +120 min | 80% | 72.3% | 88.7% | 16.4 pts | 57.9 |
| +120 min | 90% | 84.7% | 95.7% | 11.0 pts | 83.7 |

---

## Track 3: Pakistani Dish Vision & Open Weights Audit (`EXP-004`, `EXP-016`, `EXP-021`, `EXP-022`)

### Pool T Held Out SMF Split (1,466 images, 54 classes)
- **Trained linear head on frozen CLIP:** `70.8%` Top 1 · `89.4%` Top 3 · **`93.8%` Top 5** (`+13.6 pts [11.7, 15.8]` over CLIP ViT B/32 zero shot)
- **CLIP ViT L/14 zero shot:** `58.9%` Top 1 · `80.2%` Top 3 · `88.0%` Top 5
- **CLIP ViT B/32 zero shot:** `48.4%` Top 1 · `70.4%` Top 3 · `80.2%` Top 5

### Common 15 Class Apples to Apples Audit (414 images)
- **Trained CLIP linear head:** `73.2%` Top 1 · `92.0%` Top 5
- **CLIP ViT L/14 zero shot:** `61.6%` Top 1 · `88.4%` Top 5
- **dima806 ViT:** `55.3%` Top 1 · `82.1%` Top 5
- **CLIP ViT B/32 zero shot:** `50.7%` Top 1 · `81.4%` Top 5
- **GlycoCare+ (open weights):** **`45.4%` Top 1** · `73.2%` Top 5 (`43.4%` across 2,699 SMF images, refuting its published `87.5%` accuracy claim)

*License Governance:* SMF dataset licensing prohibits redistributing trained weights, so those weights stay strictly offline.

---

## Track 4: Multilingual RAG Reranking & CPU Latency (`EXP-040`, 180 Queries, 105 Corpus Entries)

| Model | Pooled R@5 | EN | UR | RU | Delta vs. Shipped | CPU Latency & Status |
| --- | --- | --- | --- | --- | --- | --- |
| **Shipped hybrid (MiniLM + BM25 + TF IDF)** | **54.62%** | 60.92% | 52.11% | 50.83% | Baseline | Sub second · **Shipped** (`nDCG@5 67.75`, exact answer R@5 `71.69%`) |
| Nemotron 3.5 Rerank 1B (top 20) | 60.39% | 66.30% | 58.99% | 55.88% | +5.8 pts [+3.3, +8.3] | `~19s/query` (`1.046s/pair x 18.13`) · Lab only (`exact answer R@5 80.12%`) |
| Nemotron 3.5 Rerank 1B (top 10) | 59.32% | 65.98% | 57.61% | 54.37% | +4.7 pts | `~10s/query` estimate · Lab only |
| Qwen3 0.6B untrained (top 20) | 49.64% | 59.99% | 46.74% | 42.20% | -5.0 pts [-8.7, -1.3] | Rejected |
| Mavkif mT5 reranker (top 20) | 46.03% | 51.33% | 42.02% | 44.74% | -8.6 pts [-13.3, -4.1] | Rejected |

Query level Win / Tie / Loss (Nemotron top 20 vs. shipped): **49 improved / 115 unchanged / 16 regressed** (EN `20/32/8`, UR `15/41/4`, RU `14/42/4`).

---

## Five Documented Engineering Failure Gates

1. **`EXP-040` Retrieval Regressions (`16/180`):** Even the highest scoring reranker regressed 16 queries relative to the shipped hybrid retriever. Held back pending independent relevance audits.
2. **`EXP-040` CPU Latency (`~19s/query`):** Violated interactive chat latency budgets on CPU serving hardware. Kept offline.
3. **`EXP-047` T2D Conformal Undercoverage (`72.3% vs 88.7%`):** Pooled conformal calibration systematically undercovered Type 2 diabetes cohorts. Rejected pooled calibration in favor of mandatory per group calibration.
4. **`EXP-008` Pre Meal Gap Cliff (`100%` window attrition):** A contiguous 60 minute CGM dropout ending at meal start caused total window attrition. Enforced explicit missingness abstention instead of silent imputation.
5. **`EXP-016` Monocular Depth Portion Failure (`59.4% to 73.7%` palao MAPE):** Three monocular depth families across two formulations failed the `<= 20%` MAPE gate. Closed vision portion estimation on evidence in favor of user confirmed weights.

---

## Complete 47 Study Registry (`EXP-001` to `EXP-047`)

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
