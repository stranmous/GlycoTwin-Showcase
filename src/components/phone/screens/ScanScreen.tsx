import { useEffect, useState } from 'react';
import {
  Barcode,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Coffee,
  Flame,
  Image as ImageIcon,
  Plus,
  ScanLine,
  Utensils,
} from 'lucide-react';
import {
  CHAI_REFERENCE,
  MEAL_ADDONS,
  PACKAGED_BARCODE_SKUS,
  SCAN_DISH_PRESETS,
  type MealRecord,
  type PackagedBarcodeSku,
  type ScanDishPreset,
} from '../../../data/simulatorSeed';
import { useSimulator } from '../SimulatorContext';

type ScanStep = 'entry' | 'picker' | 'barcode' | 'chai' | 'analyzing' | 'confirm' | 'review' | 'saved';

export function ScanScreen() {
  const {
    darkMode,
    addMeal,
    setActiveTab,
    openMealDetail,
    openWhatIfForMeal,
    scanResetKey,
    initialScanPresetId,
    emitApiTrace,
  } = useSimulator();

  const [step, setStep] = useState<ScanStep>('entry');
  const [preset, setPreset] = useState<ScanDishPreset>(SCAN_DISH_PRESETS[0]);
  const [dishName, setDishName] = useState<string>(SCAN_DISH_PRESETS[0].name);
  const [weightGrams, setWeightGrams] = useState<number>(SCAN_DISH_PRESETS[0].defaultWeightGrams);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState<boolean>(false);
  const [savedMealId, setSavedMealId] = useState<string | null>(null);
  const [savedSummary, setSavedSummary] = useState<{ name: string; calories: number; carbs: number } | null>(null);
  const [manualMode, setManualMode] = useState<boolean>(false);

  // ADR-0013 PK Barcode / OCR state
  const [activeSku, setActiveSku] = useState<PackagedBarcodeSku>(PACKAGED_BARCODE_SKUS[0]);
  const [skuPortion, setSkuPortion] = useState<number>(PACKAGED_BARCODE_SKUS[0].defaultPortion);

  // chai.py sweetener state
  const [chaiSweetener, setChaiSweetener] = useState<'sugar' | 'gur'>('sugar');
  const [chaiSugarTsp, setChaiSugarTsp] = useState<0 | 1 | 2>(1);
  const [chaiGurGrams, setChaiGurGrams] = useState<number>(10);

  // Deep-link presets triggered from Capabilities or Hero ledger links
  useEffect(() => {
    if (!initialScanPresetId) return;
    if (initialScanPresetId === 'scan-barcode') {
      setActiveSku(PACKAGED_BARCODE_SKUS[0]);
      setSkuPortion(PACKAGED_BARCODE_SKUS[0].defaultPortion);
      setStep('barcode');
      return;
    }
    if (initialScanPresetId === 'scan-chai') {
      setChaiSweetener('sugar');
      setChaiSugarTsp(1);
      setStep('chai');
      return;
    }
    const found =
      SCAN_DISH_PRESETS.find((p) => p.id === initialScanPresetId) ?? SCAN_DISH_PRESETS[0];
    setPreset(found);
    setDishName(found.name);
    setWeightGrams(found.defaultWeightGrams);
    setSelectedAddons([]);
    setManualMode(false);
    setStep('analyzing');
  }, [scanResetKey, initialScanPresetId]);

  useEffect(() => {
    if (step !== 'analyzing') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(
      () => {
        setStep('confirm');
      },
      reduced ? 120 : 850,
    );
    return () => window.clearTimeout(timer);
  }, [step]);

  const startScanWithPreset = (chosen: ScanDishPreset) => {
    setPreset(chosen);
    setDishName(chosen.name);
    setWeightGrams(chosen.defaultWeightGrams);
    setSelectedAddons([]);
    setManualMode(false);
    setStep('analyzing');
    emitApiTrace({
      method: 'POST',
      endpoint: '/api/v1/nutrition/estimate',
      moduleCode: 'M5 CLIP',
      detail: `scene_router → cooked_meal (${chosen.name})`,
      latencyLabel: '210 ms',
    });
  };

  const startManual = () => {
    const base = SCAN_DISH_PRESETS[1];
    setPreset(base);
    setDishName('Chicken biryani');
    setWeightGrams(180);
    setSelectedAddons([]);
    setManualMode(true);
    setStep('confirm');
  };

  const selectSku = (sku: PackagedBarcodeSku) => {
    setActiveSku(sku);
    setSkuPortion(sku.defaultPortion);
    emitApiTrace({
      method: sku.id === 'sku-label-ocr' ? 'POST' : 'GET',
      endpoint:
        sku.id === 'sku-label-ocr'
          ? '/api/v1/nutrition/packaged/label'
          : `/api/v1/nutrition/packaged/barcode/${sku.gtin}`,
      moduleCode: 'M5 ADR-0013',
      detail: `${sku.brand} ${sku.name} · ${sku.tierHit}`,
      latencyLabel: sku.id === 'sku-label-ocr' ? '480 ms' : '8 ms',
    });
  };

  const scale = Math.max(0.2, Math.min(4, weightGrams / 100));
  const addonTotals = MEAL_ADDONS.filter((a) => selectedAddons.includes(a.id)).reduce(
    (acc, a) => ({
      calories: acc.calories + a.calories,
      carbs: acc.carbs + a.carbs,
      protein: acc.protein + a.protein,
      fat: acc.fat + a.fat,
      fiber: acc.fiber + a.fiber,
    }),
    { calories: 0, carbs: 0, protein: 0, fat: 0, fiber: 0 },
  );

  const computed = {
    calories: Math.round((preset.per100g.calories * scale + addonTotals.calories) * 10) / 10,
    carbs: Math.round((preset.per100g.carbs * scale + addonTotals.carbs) * 10) / 10,
    protein: Math.round((preset.per100g.protein * scale + addonTotals.protein) * 10) / 10,
    fat: Math.round((preset.per100g.fat * scale + addonTotals.fat) * 10) / 10,
    fiber: Math.round((preset.per100g.fiber * scale + addonTotals.fiber) * 10) / 10,
  };

  const skuScale = skuPortion / 100;
  const computedSku = {
    calories: Math.round(activeSku.per100.calories * skuScale * 10) / 10,
    carbs: Math.round(activeSku.per100.carbs * skuScale * 10) / 10,
    sugars:
      activeSku.per100.sugars === null
        ? null
        : Math.round(activeSku.per100.sugars * skuScale * 10) / 10,
    protein: Math.round(activeSku.per100.protein * skuScale * 10) / 10,
    fat: Math.round(activeSku.per100.fat * skuScale * 10) / 10,
    fiber:
      activeSku.per100.fiber === null
        ? null
        : Math.round(activeSku.per100.fiber * skuScale * 10) / 10,
  };

  const chaiSweetenerCarbs =
    chaiSweetener === 'sugar'
      ? Math.round(chaiSugarTsp * CHAI_REFERENCE.sugarCarbsPerTsp * 10) / 10
      : Math.round(((chaiGurGrams * CHAI_REFERENCE.gurCarbsPer100g) / 100) * 10) / 10;
  const chaiSweetenerKcal =
    chaiSweetener === 'sugar'
      ? Math.round(chaiSugarTsp * CHAI_REFERENCE.sugarKcalPerTsp * 10) / 10
      : Math.round(((chaiGurGrams * CHAI_REFERENCE.gurKcalPer100g) / 100) * 10) / 10;
  const chaiTotalCarbs = Math.round((CHAI_REFERENCE.plainMilkCarbs + chaiSweetenerCarbs) * 10) / 10;
  const chaiTotalKcal = Math.round((CHAI_REFERENCE.plainMilkCalories + chaiSweetenerKcal) * 10) / 10;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSaveDish = () => {
    const addonNames = MEAL_ADDONS.filter((a) => selectedAddons.includes(a.id)).map((a) => a.name);
    const fullName = addonNames.length > 0 ? `${dishName} + ${addonNames.join(', ')}` : dishName;
    const newId = `meal-${Date.now()}`;
    const record: MealRecord = {
      id: newId,
      name: fullName,
      timeLabel: 'Just now',
      portionLabel: `${weightGrams} g${manualMode ? ' weighed' : ' confirmed'}`,
      weightGrams,
      calories: computed.calories,
      carbs: computed.carbs,
      protein: computed.protein,
      fat: computed.fat,
      fiber: computed.fiber,
      imagePath: manualMode ? undefined : preset.imagePath,
      sourceNote: manualMode
        ? `Weighed entry (${weightGrams} g) · ${preset.usdaCitation}`
        : `${preset.densityFactorNote} · ${preset.usdaCitation}`,
      postMealGlucose: 'Newly logged · run What if... to simulate 2-hour curve',
    };
    addMeal(record);
    setSavedMealId(newId);
    setSavedSummary({ name: fullName, calories: computed.calories, carbs: computed.carbs });
    setStep('saved');
  };

  const handleSaveBarcode = () => {
    const newId = `meal-${Date.now()}`;
    const record: MealRecord = {
      id: newId,
      name: `${activeSku.brand} ${activeSku.name}`,
      timeLabel: 'Just now',
      portionLabel: `${skuPortion} ${activeSku.unit} · ${activeSku.gtin}`,
      weightGrams: skuPortion,
      calories: computedSku.calories,
      carbs: computedSku.carbs,
      protein: computedSku.protein,
      fat: computedSku.fat,
      fiber: computedSku.fiber,
      sourceNote: `${activeSku.tierHit} · ${activeSku.validationNote}`,
      postMealGlucose: 'Packaged scan logged · run What if... to simulate 2-hour curve',
      hasMissingData: computedSku.sugars === null || computedSku.fiber === null,
    };
    addMeal(record);
    setSavedMealId(newId);
    setSavedSummary({
      name: record.name,
      calories: computedSku.calories,
      carbs: computedSku.carbs,
    });
    setStep('saved');
  };

  const handleSaveChai = () => {
    const newId = `meal-${Date.now()}`;
    const sweetLabel =
      chaiSweetener === 'sugar'
        ? chaiSugarTsp === 0
          ? 'unsweetened (milk sugar only)'
          : `${chaiSugarTsp} tsp sugar`
        : `${chaiGurGrams} g gur`;
    const record: MealRecord = {
      id: newId,
      name: `Doodh patti chai (${sweetLabel})`,
      timeLabel: 'Just now',
      portionLabel: `1 cup (${CHAI_REFERENCE.cupMl} ml)`,
      weightGrams: CHAI_REFERENCE.cupGrams,
      calories: chaiTotalKcal,
      carbs: chaiTotalCarbs,
      protein: CHAI_REFERENCE.plainMilkProtein,
      fat: CHAI_REFERENCE.plainMilkFat,
      fiber: 0,
      sourceNote: `chai.py · 9.9 g milk base + ${chaiSweetenerCarbs} g sweetener · IFCT/FCT Pakistan`,
      postMealGlucose: 'Chai logged · run What if... to simulate 2-hour curve',
    };
    addMeal(record);
    setSavedMealId(newId);
    setSavedSummary({
      name: record.name,
      calories: chaiTotalKcal,
      carbs: chaiTotalCarbs,
    });
    setStep('saved');
  };

  // Step: Analyzing overlay
  if (step === 'analyzing') {
    return (
      <div className="relative flex flex-1 flex-col items-center justify-center bg-[#0c261e] px-5 text-[#faf7f2]">
        <div className="relative w-full overflow-hidden rounded-2xl border border-white/15 bg-[#081c16] p-4">
          <div className="relative overflow-hidden rounded-xl">
            <img
              src={preset.imagePath}
              alt={`Analyzing ${preset.name}`}
              width={280}
              height={160}
              className="h-44 w-full object-cover opacity-55"
            />
            <span className="absolute top-2.5 left-2.5 h-5 w-5 border-t-2 border-l-2 border-[#4ce0a8]" />
            <span className="absolute top-2.5 right-2.5 h-5 w-5 border-t-2 border-r-2 border-[#4ce0a8]" />
            <span className="absolute bottom-2.5 left-2.5 h-5 w-5 border-b-2 border-l-2 border-[#4ce0a8]" />
            <span className="absolute bottom-2.5 right-2.5 h-5 w-5 border-b-2 border-r-2 border-[#4ce0a8]" />
          </div>
          <div className="mt-4 text-center">
            <p className="text-[15px] font-semibold">Routing scene &amp; dish</p>
            <p className="mt-1 font-mono-num text-[11px] text-[#9ebbb0]">
              CLIP 4-way router → cooked_meal shortlist
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setStep('entry')}
          className="mt-4 rounded-xl border border-white/20 bg-white/10 px-5 py-2 text-[12.5px] font-medium text-[#faf7f2] hover:bg-white/15"
        >
          Cancel
        </button>
      </div>
    );
  }

  // Step: Saved confirmation
  if (step === 'saved' && savedMealId && savedSummary) {
    return (
      <div className="phone-scroll flex flex-1 flex-col justify-between overflow-y-auto px-4 py-4">
        <div>
          <h3 className={`text-[18px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
            Meal saved
          </h3>
          <div className="mt-3 flex flex-col items-center rounded-2xl bg-[#0c2f25] px-5 py-7 text-center text-[#faf7f2]">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d2eedf] text-[#082920]">
              <Check className="h-5 w-5" strokeWidth={2} />
            </span>
            <p className="mt-3 text-[15.5px] font-semibold">{savedSummary.name}</p>
            <p className="mt-1 font-mono-num text-[12px] text-[#a5bfb4]">
              {savedSummary.calories} kcal · {savedSummary.carbs} g carbs
            </p>
            <p className="mt-2 text-[11.5px] text-[#8eb0a2]">
              Added to Today&apos;s nutrition and ready for What if... simulation.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <button
            type="button"
            onClick={() => openWhatIfForMeal(savedMealId, { mode: 'portion', portionPercent: 75 })}
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            Simulate in What if...
          </button>
          <button
            type="button"
            onClick={() => openMealDetail(savedMealId)}
            className={`w-full rounded-xl border py-2.5 text-[13px] font-medium ${
              darkMode
                ? 'border-white/15 text-[#faf7f2] hover:bg-white/5'
                : 'border-[#0b6b58]/35 text-[#0b6b58] hover:bg-[#dff2ea]/50'
            }`}
          >
            View meal details
          </button>
          <button
            type="button"
            onClick={() => {
              setStep('entry');
              setActiveTab('dashboard');
            }}
            className={`w-full py-2 text-[12.5px] font-medium ${
              darkMode ? 'text-[#9ab0a7]' : 'text-[#41554d]'
            }`}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="phone-scroll flex-1 overflow-y-auto px-4 pb-4">
      {/* Top nav bar */}
      <div className="flex items-center gap-2 pt-2 pb-3">
        {step !== 'entry' && (
          <button
            type="button"
            aria-label="Go back"
            onClick={() => {
              if (step === 'review') setStep('confirm');
              else setStep('entry');
            }}
            className="rounded-lg p-1 opacity-75 hover:opacity-100"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
          </button>
        )}
        <h3 className={`text-[18px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
          {step === 'entry' && 'Unified scanner'}
          {step === 'picker' && 'Choose sample plate'}
          {step === 'barcode' && 'PK barcode & label OCR'}
          {step === 'chai' && 'Doodh patti chai'}
          {step === 'confirm' && "What's on the plate?"}
          {step === 'review' && 'Review meal'}
        </h3>
      </div>

      {/* Step 1: Entry */}
      {step === 'entry' && (
        <div>
          <img
            src="./images/daal-roti.webp"
            alt="Daal and roti sample meal"
            width={320}
            height={160}
            className="h-36 w-full rounded-2xl object-cover"
          />

          <div
            className={`mt-3 rounded-2xl border p-3.5 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <h4 className={`text-[14.5px] font-semibold ${darkMode ? 'text-[#faf7f2]' : 'text-[#14231d]'}`}>
              Cooked plates, PK barcodes &amp; chai
            </h4>
            <p className={`mt-1 text-[11.5px] leading-relaxed ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
              ADR-0013 routes cooked dishes, GS1 Pakistan barcodes (55 SKUs), nutrition labels, and chai sweetener pricing.
            </p>

            <div className="mt-3 space-y-2">
              <button
                type="button"
                onClick={() => setStep('picker')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b6b58] py-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#085646]"
              >
                <Camera className="h-4 w-4" strokeWidth={1.6} />
                <span>Scan cooked plate (CLIP shortlist)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  selectSku(PACKAGED_BARCODE_SKUS[0]);
                  setStep('barcode');
                }}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-[12.5px] font-medium transition-colors duration-150 ${
                  darkMode
                    ? 'border-[#4ce0a8]/40 text-[#4ce0a8] hover:bg-white/5'
                    : 'border-[#0b6b58]/35 text-[#0b6b58] hover:bg-[#dff2ea]/50'
                }`}
              >
                <Barcode className="h-4 w-4" strokeWidth={1.6} />
                <span>Scan PK barcode / label OCR</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('chai');
                    emitApiTrace({
                      method: 'POST',
                      endpoint: '/api/v1/nutrition/chai/price',
                      moduleCode: 'M5 chai.py',
                      detail: '9.9 g milk base + sugar tsp / weighed gur',
                      latencyLabel: '4 ms',
                    });
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12px] font-medium transition-colors ${
                    darkMode
                      ? 'border-white/12 bg-[#141a18] text-[#dce6e1] hover:bg-[#232c29]'
                      : 'border-[#14231d]/12 bg-[#faf7f2] text-[#14231d] hover:bg-[#f0e9dd]'
                  }`}
                >
                  <Coffee className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Chai sugar/gur</span>
                </button>
                <button
                  type="button"
                  onClick={() => startScanWithPreset(SCAN_DISH_PRESETS[0])}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12px] font-medium transition-colors ${
                    darkMode
                      ? 'border-white/12 bg-[#141a18] text-[#dce6e1] hover:bg-[#232c29]'
                      : 'border-[#14231d]/12 bg-[#faf7f2] text-[#14231d] hover:bg-[#f0e9dd]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Quick: Daal</span>
                </button>
              </div>

              <button
                type="button"
                onClick={startManual}
                className={`w-full py-1 text-[12px] font-medium underline underline-offset-4 ${
                  darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
                }`}
              >
                Enter weighed grams manually
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 1b: ADR-0013 PK Barcode & Label OCR Waterfall */}
      {step === 'barcode' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-1.5">
            {PACKAGED_BARCODE_SKUS.map((sku) => {
              const active = sku.id === activeSku.id;
              return (
                <button
                  key={sku.id}
                  type="button"
                  onClick={() => selectSku(sku)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                      : darkMode
                        ? 'border-white/12 bg-[#1b2220] text-[#dce6e1] hover:bg-[#242e2a]'
                        : 'border-[#14231d]/12 bg-white text-[#14231d] hover:bg-[#f3ece1]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">
                      {sku.brand} · {sku.name}
                    </p>
                    <p
                      className={`font-mono-num text-[10px] ${
                        active ? 'text-[#d6f5e6]' : darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'
                      }`}
                    >
                      {sku.gtin}
                    </p>
                  </div>
                  <span
                    className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 font-mono-num text-[9.5px] ${
                      active
                        ? 'bg-white/15 text-white'
                        : darkMode
                          ? 'bg-white/8 text-[#9ab0a7]'
                          : 'bg-[#f3ece1] text-[#41554d]'
                    }`}
                  >
                    {sku.id === 'sku-label-ocr' ? 'OCR' : 'GS1 896'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Waterfall resolution card */}
          <div className="rounded-2xl bg-[#0c2f25] p-3.5 text-[#faf7f2]">
            <p className="font-mono-num text-[10px] text-[#4ce0a8]">{activeSku.tierHit}</p>
            <p className="mt-1 text-[14.5px] font-semibold">
              {activeSku.brand} {activeSku.name}
            </p>
            <p className="font-mono-num text-[11px] text-[#a8c5ba]">
              {activeSku.packLabel} · {activeSku.category}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10px] text-[#b4ccc2]">Carbs</div>
                <div className="font-mono-num mt-0.5 text-[15px] font-semibold">
                  {computedSku.carbs} g
                </div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10px] text-[#b4ccc2]">Calories</div>
                <div className="font-mono-num mt-0.5 text-[15px] font-semibold">
                  {computedSku.calories} kcal
                </div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2 text-center">
                <div className="text-[10px] text-[#b4ccc2]">Sugars</div>
                <div className="font-mono-num mt-0.5 text-[12.5px] font-semibold">
                  {computedSku.sugars === null ? 'Unknown' : `${computedSku.sugars} g`}
                </div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2 text-center">
                <div className="text-[10px] text-[#b4ccc2]">Fiber</div>
                <div className="font-mono-num mt-0.5 text-[12.5px] font-semibold">
                  {computedSku.fiber === null ? 'Unknown' : `${computedSku.fiber} g`}
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#9ebbb0]">
              {activeSku.validationNote}
            </p>
          </div>

          {/* Portion slider */}
          <div
            className={`rounded-2xl border p-3 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <div className="flex items-center justify-between text-[12px]">
              <label htmlFor="sku-portion-slider" className="font-medium">
                Consumed amount ({activeSku.unit})
              </label>
              <span
                className={`font-mono-num font-semibold ${
                  darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
                }`}
              >
                {skuPortion} {activeSku.unit}
              </span>
            </div>
            <input
              id="sku-portion-slider"
              type="range"
              min={15}
              max={activeSku.unit === 'ml' ? 500 : 150}
              step={5}
              value={skuPortion}
              onChange={(e) => setSkuPortion(Number(e.target.value))}
              className={`glyco-slider mt-2.5 ${darkMode ? 'glyco-slider-dark' : ''}`}
            />
          </div>

          <button
            type="button"
            onClick={handleSaveBarcode}
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            Save packaged meal
          </button>
        </div>
      )}

      {/* Step 1c: chai.py Sweetener Pricing */}
      {step === 'chai' && (
        <div className="space-y-3">
          <div className="rounded-2xl bg-[#0c2f25] p-3.5 text-[#faf7f2]">
            <p className="font-mono-num text-[10px] text-[#4ce0a8]">
              chai.py · 200 ml reference doodh patti
            </p>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="font-mono-num text-[26px] font-semibold">{chaiTotalCarbs} g</span>
              <span className="font-mono-num text-[12px] text-[#b4ccc2]">{chaiTotalKcal} kcal</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#a8c5ba]">
              Plain unsweetened doodh patti still carries{' '}
              <strong className="text-white">{CHAI_REFERENCE.plainMilkCarbs} g</strong> milk carbs,
              and sweetener adds <strong className="text-[#4ce0a8]">+{chaiSweetenerCarbs} g</strong>.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <p className="text-[12px] font-medium">Sweetener type</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChaiSweetener('sugar')}
                className={`rounded-xl border py-2 text-[12px] font-medium ${
                  chaiSweetener === 'sugar'
                    ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                    : darkMode
                      ? 'border-white/12 text-[#c7d6d0]'
                      : 'border-[#14231d]/12 text-[#14231d]'
                }`}
              >
                Sugar (teaspoons)
              </button>
              <button
                type="button"
                onClick={() => setChaiSweetener('gur')}
                className={`rounded-xl border py-2 text-[12px] font-medium ${
                  chaiSweetener === 'gur'
                    ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                    : darkMode
                      ? 'border-white/12 text-[#c7d6d0]'
                      : 'border-[#14231d]/12 text-[#14231d]'
                }`}
              >
                Gur (weighed g)
              </button>
            </div>

            {chaiSweetener === 'sugar' ? (
              <div className="mt-3">
                <p className={`text-[11.5px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
                  Granulated sugar · 4.2 g carbs per level teaspoon
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {([0, 1, 2] as const).map((tsp) => (
                    <button
                      key={tsp}
                      type="button"
                      onClick={() => setChaiSugarTsp(tsp)}
                      className={`rounded-xl border py-2 font-mono-num text-[12px] font-medium ${
                        chaiSugarTsp === tsp
                          ? darkMode
                            ? 'border-[#4ce0a8] bg-[#17362b] text-[#4ce0a8]'
                            : 'border-[#0b6b58] bg-[#dff2ea] text-[#082920]'
                          : darkMode
                            ? 'border-white/10 text-[#c7d6d0]'
                            : 'border-[#14231d]/12 text-[#14231d]'
                      }`}
                    >
                      {tsp === 0 ? '0 tsp' : `${tsp} tsp`}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-3">
                <div className="flex items-center justify-between text-[12px]">
                  <label htmlFor="gur-grams-slider">Weighed jaggery (gur)</label>
                  <span
                    className={`font-mono-num font-semibold ${
                      darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
                    }`}
                  >
                    {chaiGurGrams} g
                  </span>
                </div>
                <input
                  id="gur-grams-slider"
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={chaiGurGrams}
                  onChange={(e) => setChaiGurGrams(Number(e.target.value))}
                  className={`glyco-slider mt-2.5 ${darkMode ? 'glyco-slider-dark' : ''}`}
                />
                <p className={`mt-1.5 text-[10.5px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
                  IFCT 2017: 84.5 g carbs/100 g. Weighed grams only (no sourced gur spoon weight).
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveChai}
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            Save chai ({chaiTotalCarbs} g carbs)
          </button>
        </div>
      )}

      {/* Step 1d: Sample plate picker */}
      {step === 'picker' && (
        <div className="space-y-3">
          <p className={`text-[12px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
            Select a captured Pakistani plate to run the M5 CLIP shortlist workflow:
          </p>
          {SCAN_DISH_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => startScanWithPreset(item)}
              className={`w-full overflow-hidden rounded-2xl border text-left transition-colors duration-150 ${
                darkMode
                  ? 'border-white/10 bg-[#1b2220] hover:bg-[#232c29]'
                  : 'border-[#14231d]/10 bg-white hover:bg-[#f7f2ea]'
              }`}
            >
              <img
                src={item.imagePath}
                alt={item.name}
                width={320}
                height={130}
                className="h-32 w-full object-cover"
              />
              <div className="p-3">
                <p className="text-[14px] font-semibold">{item.name}</p>
                <p
                  className={`mt-0.5 font-mono-num text-[11px] ${
                    darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'
                  }`}
                >
                  {item.densityFactorNote}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Confirm Dish Shortlist + Portion Weight */}
      {step === 'confirm' && (
        <div className="space-y-3">
          {!manualMode && (
            <img
              src={preset.imagePath}
              alt={preset.name}
              width={320}
              height={136}
              className="h-32 w-full rounded-2xl object-cover"
            />
          )}

          <div>
            <p className={`text-[12px] font-medium ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
              {manualMode ? 'Choose reference dish' : 'CLIP shortlist · confirm your dish'}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {preset.shortlist.map((opt) => {
                const active = dishName === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDishName(opt)}
                    className={`rounded-xl border px-2.5 py-2 text-[12px] font-medium transition-colors duration-150 ${
                      active
                        ? 'border-[#0b6b58] bg-[#0b6b58] text-white'
                        : darkMode
                          ? 'border-white/12 bg-[#1b2220] text-[#dce6e1] hover:bg-[#242e2a]'
                          : 'border-[#14231d]/14 bg-white text-[#14231d] hover:bg-[#f3ece1]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <label htmlFor="scan-weight-input" className="text-[12.5px] font-medium">
                Portion weight (g)
              </label>
              <span
                className={`font-mono-num text-[13px] font-semibold ${
                  darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
                }`}
              >
                {weightGrams} g
              </span>
            </div>
            <input
              id="scan-weight-input"
              type="range"
              min={80}
              max={450}
              step={10}
              value={weightGrams}
              onChange={(e) => setWeightGrams(Number(e.target.value))}
              className={`glyco-slider mt-3 ${darkMode ? 'glyco-slider-dark' : ''}`}
            />
            <div className="mt-2 flex justify-between font-mono-num text-[10.5px] opacity-65">
              <span>80 g (small)</span>
              <span>200 g</span>
              <span>450 g (large)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('review')}
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            Review meal nutrition
          </button>
        </div>
      )}

      {/* Step 3: Review meal & Add sides */}
      {step === 'review' && (
        <div className="space-y-3">
          <div
            className={`flex items-center gap-3 rounded-2xl border p-3 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            {!manualMode ? (
              <img
                src={preset.imagePath}
                alt={dishName}
                width={52}
                height={52}
                className="h-13 w-13 rounded-xl object-cover"
              />
            ) : (
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#dff2ea] text-[#0b6b58]">
                <Utensils className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{dishName}</p>
              <p className={`font-mono-num text-[11.5px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
                {weightGrams} g · {manualMode ? 'Weighed entry' : 'Confirmed plate'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep('confirm')}
              className={`text-[11.5px] font-medium underline underline-offset-2 ${
                darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'
              }`}
            >
              Edit
            </button>
          </div>

          <div className="rounded-2xl bg-[#0c2f25] p-3.5 text-[#faf7f2]">
            <p className="text-[12.5px] font-semibold">Meal nutrition</p>
            <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-[#163f32] px-3 py-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c9ecb5] text-[#0c2f25]">
                <Flame className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div>
                <div className="text-[10.5px] text-[#b4ccc2]">Calories</div>
                <div className="font-mono-num text-[19px] font-semibold leading-tight">
                  {computed.calories} kcal
                </div>
              </div>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10.5px] text-[#b4ccc2]">Carbs</div>
                <div className="font-mono-num mt-0.5 text-[14px] font-semibold">{computed.carbs} g</div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10.5px] text-[#b4ccc2]">Protein</div>
                <div className="font-mono-num mt-0.5 text-[14px] font-semibold">{computed.protein} g</div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10.5px] text-[#b4ccc2]">Fat</div>
                <div className="font-mono-num mt-0.5 text-[14px] font-semibold">{computed.fat} g</div>
              </div>
              <div className="rounded-xl bg-[#163f32] p-2.5 text-center">
                <div className="text-[10.5px] text-[#b4ccc2]">Fiber</div>
                <div className="font-mono-num mt-0.5 text-[14px] font-semibold">{computed.fiber} g</div>
              </div>
            </div>
            <p className="mt-2.5 text-[10.5px] text-[#9ebbb0]">
              Estimated using dish_table_v1.csv. Blank fields stay unknown.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-3.5 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <p className="text-[13px] font-semibold">Add to this meal</p>
            <p className={`mt-0.5 text-[11px] ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
              Add sides or drinks the photo missed:
            </p>
            <div className="mt-2.5 space-y-1.5">
              {MEAL_ADDONS.map((addon) => {
                const included = selectedAddons.includes(addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon.id)}
                    aria-pressed={included}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[12px] transition-colors duration-150 ${
                      included
                        ? darkMode
                          ? 'border-[#4ce0a8]/40 bg-[#17362b] text-[#faf7f2]'
                          : 'border-[#0b6b58]/35 bg-[#dff2ea] text-[#082920]'
                        : darkMode
                          ? 'border-white/10 bg-[#141a18] text-[#c7d6d0]'
                          : 'border-[#14231d]/10 bg-[#faf7f2] text-[#14231d]'
                    }`}
                  >
                    <div>
                      <span className="font-medium">{addon.name}</span>
                      <span className="ml-1.5 font-mono-num text-[10.5px] opacity-70">
                        +{addon.carbs} g carbs
                      </span>
                    </div>
                    {included ? (
                      <span className="text-[11px] font-medium">Added</span>
                    ) : (
                      <Plus className="h-3.5 w-3.5 opacity-70" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`rounded-2xl border px-3.5 py-2.5 ${
              darkMode ? 'border-white/10 bg-[#1b2220]' : 'border-[#14231d]/8 bg-white'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowDetails((s) => !s)}
              aria-expanded={showDetails}
              className="flex w-full items-center justify-between text-[12.5px] font-medium"
            >
              <span className="flex items-center gap-2">
                <ScanLine
                  className={`h-3.5 w-3.5 ${darkMode ? 'text-[#4ce0a8]' : 'text-[#0b6b58]'}`}
                />
                Estimate details &amp; provenance
              </span>
              {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            {showDetails && (
              <p className={`mt-2 text-[11px] leading-relaxed ${darkMode ? 'text-[#9ab0a7]' : 'text-[#5d6f67]'}`}>
                {preset.usdaCitation}. {preset.densityFactorNote}.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveDish}
            className="w-full rounded-xl bg-[#0b6b58] py-2.5 text-[13px] font-medium text-white hover:bg-[#085646]"
          >
            Save meal
          </button>
        </div>
      )}
    </div>
  );
}
