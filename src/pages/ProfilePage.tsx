import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Download,
  FileSpreadsheet,
  Info,
  Moon,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import {
  ACTIVITY_FACTORS,
  calculateBMI,
  calculateBMR,
  calculateTDEE,
  isSpecialSafetyGroup,
  summarizeFoodLogs,
} from '../utils/nutritionMath';
import {
  ActivityLevel,
  AllergenType,
  BiologicalSex,
  DietaryPreference,
  HealthGoal,
  SpecialCondition,
} from '../types/nutrition';
import {
  addDaysISO,
  exportDatasetJSON,
  exportFoodLogsCSV,
  getTodayISO,
  validateImportedDataset,
} from '../utils/storage';
import { compressImageFile } from '../utils/indexedDb';
import { PWAInstallButton } from '../components/PWAInstallButton';

const ALLERGEN_LIST: AllergenType[] = [
  '蛋類',
  '乳製品',
  '花生',
  '堅果',
  '大豆',
  '含麩質穀物',
  '魚類',
  '甲殼類',
];

export const ProfilePage: React.FC = () => {
  const {
    dataset,
    mode,
    theme,
    toggleTheme,
    switchMode,
    updateProfile,
    updateTargets,
    resetTargetsToFormula,
    addWeightLog,
    deleteWeightLog,
    importFullDataset,
    clearCurrentModeData,
    reopenOnboarding,
    showToast,
  } = useNutri();

  const [name, setName] = useState(dataset.profile.name);
  const [age, setAge] = useState(String(dataset.profile.age));
  const [sex, setSex] = useState<BiologicalSex>(dataset.profile.sex);
  const [heightCm, setHeightCm] = useState(String(dataset.profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(dataset.profile.weightKg));
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(dataset.profile.activityLevel);
  const [goal, setGoal] = useState<HealthGoal>(dataset.profile.goal);
  const [specialCondition, setSpecialCondition] = useState<SpecialCondition>(
    dataset.profile.specialCondition
  );
  const [dietaryPref, setDietaryPref] = useState<DietaryPreference>(
    dataset.profile.dietaryPreference
  );
  const [allergens, setAllergens] = useState<AllergenType[]>(dataset.profile.allergens);

  // Sync form when switching user/demo mode
  React.useEffect(() => {
    setName(dataset.profile.name);
    setAge(String(dataset.profile.age));
    setSex(dataset.profile.sex);
    setHeightCm(String(dataset.profile.heightCm));
    setWeightKg(String(dataset.profile.weightKg));
    setActivityLevel(dataset.profile.activityLevel);
    setGoal(dataset.profile.goal);
    setSpecialCondition(dataset.profile.specialCondition);
    setDietaryPref(dataset.profile.dietaryPreference);
    setAllergens(dataset.profile.allergens);
  }, [dataset.profile]);

  // Manual targets inputs
  const [tCal, setTCal] = useState(String(dataset.targets.calories));
  const [tPro, setTPro] = useState(String(dataset.targets.protein));
  const [tCarb, setTCarb] = useState(String(dataset.targets.carbs));
  const [tFat, setTFat] = useState(String(dataset.targets.fat));
  const [tWater, setTWater] = useState(String(dataset.targets.waterMl));

  React.useEffect(() => {
    setTCal(String(dataset.targets.calories));
    setTPro(String(dataset.targets.protein));
    setTCarb(String(dataset.targets.carbs));
    setTFat(String(dataset.targets.fat));
    setTWater(String(dataset.targets.waterMl));
  }, [dataset.targets]);

  // Weight log input
  const [wtDate, setWtDate] = useState(() => getTodayISO());
  const [wtValue, setWtValue] = useState(String(dataset.profile.weightKg));
  const [wtNote, setWtNote] = useState('');

  // Clear data two-step confirmation
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const fileImportRef = useRef<HTMLInputElement | null>(null);

  // Live metric preview
  const previewProfile = useMemo(
    () => ({
      ...dataset.profile,
      age: Math.max(10, Number(age) || 20),
      sex,
      heightCm: Math.max(100, Number(heightCm) || 160),
      weightKg: Math.max(25, Number(weightKg) || 55),
      activityLevel,
      goal,
      specialCondition,
      dietaryPreference: dietaryPref,
      allergens,
    }),
    [activityLevel, age, allergens, dataset.profile, dietaryPref, goal, heightCm, sex, specialCondition, weightKg]
  );

  const bmiInfo = useMemo(
    () => calculateBMI(previewProfile.weightKg, previewProfile.heightCm, previewProfile.age),
    [previewProfile]
  );
  const bmrValue = useMemo(() => calculateBMR(previewProfile), [previewProfile]);
  const tdeeValue = useMemo(() => calculateTDEE(previewProfile), [previewProfile]);
  const safetyNotice = useMemo(() => isSpecialSafetyGroup(previewProfile), [previewProfile]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const nAge = Number(age);
    const nHeight = Number(heightCm);
    const nWeight = Number(weightKg);
    if (!Number.isFinite(nAge) || nAge < 10 || nAge > 110) {
      showToast('年齡請輸入 10–110 歲', 'error');
      return;
    }
    if (!Number.isFinite(nHeight) || nHeight < 100 || nHeight > 230) {
      showToast('身高請輸入 100–230 cm', 'error');
      return;
    }
    if (!Number.isFinite(nWeight) || nWeight < 25 || nWeight > 250) {
      showToast('體重請輸入 25–250 kg', 'error');
      return;
    }
    updateProfile(
      {
        ...dataset.profile,
        name: name.trim() || '使用者',
        age: Math.round(nAge),
        sex,
        heightCm: Math.round(nHeight * 10) / 10,
        weightKg: Math.round(nWeight * 10) / 10,
        activityLevel,
        goal,
        specialCondition,
        dietaryPreference: dietaryPref,
        allergens,
      },
      true
    );
  };

  const handleAvatarUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360, 0.85);
      updateProfile({ ...dataset.profile, avatarUrl: dataUrl }, false);
    } catch {
      showToast('頭像圖片讀取失敗', 'error');
    }
  };

  const toggleAllergen = (item: AllergenType) => {
    setAllergens((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSaveManualTargets = (e: React.FormEvent) => {
    e.preventDefault();
    const cal = Number(tCal);
    const pro = Number(tPro);
    const carb = Number(tCarb);
    const fat = Number(tFat);
    const water = Number(tWater);
    if (cal < 800 || cal > 5000 || pro < 20 || carb < 30 || fat < 15 || water < 800) {
      showToast('目標數值超出合理生理範圍，請檢查後再儲存', 'error');
      return;
    }
    updateTargets({
      calories: Math.round(cal),
      protein: Math.round(pro),
      carbs: Math.round(carb),
      fat: Math.round(fat),
      fiber: dataset.targets.fiber,
      waterMl: Math.round(water),
      isManualOverride: true,
    });
  };

  const handleAddWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(wtValue);
    if (!Number.isFinite(val) || val < 25 || val > 250) {
      showToast('請輸入合理體重（25–250 kg）', 'error');
      return;
    }
    addWeightLog(wtDate, val, wtNote.trim() || undefined);
    setWtNote('');
  };

  const handleImportJSON = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = validateImportedDataset(String(reader.result));
      if (!parsed) {
        showToast('JSON 檔案格式不符，請確認是否為 NutriDay 匯出備份檔', 'error');
        return;
      }
      importFullDataset(parsed);
    };
    reader.readAsText(file);
  };

  const handleConfirmClear = async () => {
    if (confirmText.trim() !== '清除') {
      showToast('請輸入「清除」以確認操作', 'error');
      return;
    }
    await clearCurrentModeData();
    setConfirmClearOpen(false);
    setConfirmText('');
  };

  // Weekly printable report data
  const weeklyReportData = useMemo(() => {
    const today = getTodayISO();
    const days = Array.from({ length: 7 }, (_, i) => addDaysISO(today, -(6 - i)));
    return days.map((d) => {
      const logs = dataset.foodLogs.filter((l) => l.date === d);
      const sum = summarizeFoodLogs(logs);
      const water = dataset.waterLogs
        .filter((w) => w.date === d)
        .reduce((s, w) => s + w.amountMl, 0);
      return { date: d, sum, water };
    });
  }, [dataset.foodLogs, dataset.waterLogs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {mode === 'demo' ? '目前為展示模式（範例資料）' : '正式個人資料 · 僅儲存於本機裝置'}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            個人健康設定與資料管理
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1.5"
          >
            {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{theme === 'light' ? '切換深色模式' : '切換淺色模式'}</span>
          </button>
          <PWAInstallButton compact />
        </div>
      </section>

      {/* Profile Identity + Calculated Metrics Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 no-print">
        {/* Left: Personal Health Form (7 cols) */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center gap-4 pb-4 border-b border-[var(--border-hairline)]">
            <div className="relative shrink-0">
              <img
                src={dataset.profile.avatarUrl}
                alt="使用者頭像"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-[var(--border-hairline)] bg-[var(--bg-subtle)]"
              />
              <label
                title="更換頭像"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-[#82A88D] text-white flex items-center justify-center cursor-pointer shadow-sm hover:bg-[#6E9479]"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                />
              </label>
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                個人顯示名稱
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                年齡
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                生理性別（公式用）
              </label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as BiologicalSex)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="female">女性</option>
                <option value="male">男性</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                身高 (cm)
              </label>
              <input
                type="number"
                step="0.5"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                體重 (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                日常活動量
              </label>
              <select
                value={activityLevel}
                onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((k) => (
                  <option key={k} value={k}>
                    {ACTIVITY_FACTORS[k].label}（×{ACTIVITY_FACTORS[k].factor}）
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">
                {ACTIVITY_FACTORS[activityLevel].desc}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                健康目標
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as HealthGoal)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="balanced">均衡飲食</option>
                <option value="maintain">維持體重</option>
                <option value="lose">健康減重（溫和赤字）</option>
                <option value="gain">健康增重</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                特殊生理／照護狀態
              </label>
              <select
                value={specialCondition}
                onChange={(e) => setSpecialCondition(e.target.value as SpecialCondition)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="none">無特殊狀態（一般健康成人）</option>
                <option value="pregnant">懷孕期間</option>
                <option value="lactating">哺乳期間</option>
                <option value="medical">特殊疾病照護中（如腎病、糖尿病等）</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                飲食偏好
              </label>
              <select
                value={dietaryPref}
                onChange={(e) => setDietaryPref(e.target.value as DietaryPreference)}
                className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="balanced">均衡飲食</option>
                <option value="high_protein">高蛋白飲食</option>
                <option value="low_sugar_oil">減糖少油傾向</option>
                <option value="vegetarian">蔬食偏好</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
              過敏原標記（智慧推薦將自動標示警示）
            </label>
            <div className="flex flex-wrap gap-2">
              {ALLERGEN_LIST.map((item) => {
                const active = allergens.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAllergen(item)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'border-[#82A88D] bg-[#82A88D]/16 text-[#4E765A] dark:text-[#9FC2A9]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {safetyNotice.restricted && (
            <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-100">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{safetyNotice.reason}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-sm font-medium transition-colors"
          >
            儲存個人資料並套用公式計算
          </button>
        </form>

        {/* Right: BMI / BMR / TDEE + Manual Target Override (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              身體指標與熱量需求估算（一般健康參考）
            </h2>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">BMI 指數</div>
                <div className="text-xl font-bold font-num mt-0.5">{bmiInfo.bmi}</div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">BMR 基礎代謝</div>
                <div className="text-xl font-bold font-num mt-0.5">
                  {bmrValue} <span className="text-[10px] font-normal">kcal</span>
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">TDEE 總消耗</div>
                <div className="text-xl font-bold font-num mt-0.5">
                  {tdeeValue} <span className="text-[10px] font-normal">kcal</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-xs space-y-1.5">
              <div className="font-semibold text-[var(--text-primary)]">
                體位判讀：{bmiInfo.label}
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">{bmiInfo.note}</p>
              <p className="text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-hairline)]">
                公式說明：BMI = 體重(kg) ÷ 身高(m)²；BMR 採用 Mifflin-St Jeor 公式（男 +5 / 女 -161）；TDEE = BMR × 活動係數。
              </p>
            </div>
          </div>

          {/* Manual Targets Override */}
          <form
            onSubmit={handleSaveManualTargets}
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">每日營養目標微調</h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {dataset.targets.isManualOverride ? '目前已啟用手動自訂目標' : '目前為系統依公式自動計算'}
                </p>
              </div>
              <button
                type="button"
                onClick={resetTargetsToFormula}
                className="text-xs text-[#4E765A] dark:text-[#9FC2A9] hover:underline flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重設公式值</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  每日熱量 (kcal)
                </label>
                <input
                  type="number"
                  value={tCal}
                  onChange={(e) => setTCal(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  每日飲水 (mL)
                </label>
                <input
                  type="number"
                  step={50}
                  value={tWater}
                  onChange={(e) => setTWater(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  蛋白質 (g)
                </label>
                <input
                  type="number"
                  value={tPro}
                  onChange={(e) => setTPro(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  碳水 (g)
                </label>
                <input
                  type="number"
                  value={tCarb}
                  onChange={(e) => setTCarb(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--text-secondary)] mb-1">
                  脂肪 (g)
                </label>
                <input
                  type="number"
                  value={tFat}
                  onChange={(e) => setTFat(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[40px] rounded-xl border border-[#82A88D] bg-[#82A88D]/12 hover:bg-[#82A88D] text-[#4E765A] dark:text-[#9FC2A9] hover:text-white text-xs font-medium transition-colors"
            >
              儲存自訂營養目標
            </button>
          </form>
        </div>
      </section>

      {/* Weight Log + Data Management Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 no-print">
        {/* Weight Log Tracker (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">體重紀錄與追蹤</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              建議於固定時間（如晨起如廁後）量測，趨勢圖將自動同步更新
            </p>
          </div>

          <form onSubmit={handleAddWeight} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="date"
              value={wtDate}
              onChange={(e) => setWtDate(e.target.value)}
              className="sm:col-span-4 min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs font-num"
            />
            <input
              type="number"
              step="0.1"
              value={wtValue}
              onChange={(e) => setWtValue(e.target.value)}
              placeholder="體重 kg"
              className="sm:col-span-3 min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-num"
            />
            <input
              type="text"
              value={wtNote}
              onChange={(e) => setWtNote(e.target.value)}
              placeholder="備註（選填）"
              className="sm:col-span-3 min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
            />
            <button
              type="submit"
              className="sm:col-span-2 min-h-[40px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增</span>
            </button>
          </form>

          <div className="max-h-52 overflow-y-auto divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl bg-[var(--bg-canvas)]">
            {dataset.weightLogs.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] p-4 text-center">尚無體重紀錄</p>
            ) : (
              [...dataset.weightLogs]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between px-3.5 py-2 text-xs"
                  >
                    <div>
                      <span className="font-num text-[var(--text-muted)] mr-3">{w.date}</span>
                      <span className="font-semibold font-num text-[var(--text-primary)]">
                        {w.weightKg} kg
                      </span>
                      {w.note && (
                        <span className="text-[var(--text-muted)] ml-2">· {w.note}</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteWeightLog(w.id)}
                      aria-label="刪除體重紀錄"
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Data Export / Import / Print / Demo / Reset (6 cols) */}
        <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              資料匯出、備份與報告列印
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              所有資料皆儲存在您的瀏覽器本機，支援匯出備份或更換裝置時匯入還原
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => exportFoodLogsCSV(dataset.foodLogs, dataset.profile.name)}
              className="min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9]" />
              <span>匯出 CSV 飲食紀錄</span>
            </button>

            <button
              type="button"
              onClick={() => exportDatasetJSON(dataset, mode)}
              className="min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-[#6FA3C7]" />
              <span>匯出 JSON 完整備份</span>
            </button>

            <button
              type="button"
              onClick={() => fileImportRef.current?.click()}
              className="min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4 text-[#D99B66]" />
              <span>匯入 JSON 備份還原</span>
            </button>
            <input
              ref={fileImportRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => handleImportJSON(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4 text-[#9B8EC4]" />
              <span>列印每週營養報告</span>
            </button>
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="flex flex-wrap gap-2">
              {mode === 'demo' ? (
                <button
                  type="button"
                  onClick={() => switchMode('user')}
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#D99B66] bg-[#D99B66]/12 text-xs font-medium text-[#8E592C] dark:text-[#ECC29B]"
                >
                  切回我的正式紀錄
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => switchMode('demo', true)}
                  className="flex-1 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#5F876B]" />
                  <span>載入 14 天展示模式</span>
                </button>
              )}

              <button
                type="button"
                onClick={reopenOnboarding}
                className="min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center justify-center gap-1.5"
              >
                <Info className="w-3.5 h-3.5" />
                <span>重看新手引導</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="w-full min-h-[40px] rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{mode === 'demo' ? '重置展示模式範例資料' : '清除目前所有個人紀錄'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Printable Weekly Nutrition Report (Visible only when printing) */}
      <section className="hidden print-only p-6 bg-white text-black space-y-4">
        <div className="border-b pb-3 flex justify-between items-end">
          <div>
            <h1 className="text-xl font-bold">每日營養 NutriDay — 每週個人營養報告</h1>
            <p className="text-xs text-gray-600 mt-1">
              姓名：{dataset.profile.name} · 年齡：{dataset.profile.age} · 身高：{dataset.profile.heightCm} cm · 體重：{dataset.profile.weightKg} kg · BMI：{bmiInfo.bmi}（{bmiInfo.label}）
            </p>
          </div>
          <div className="text-xs text-gray-500">列印日期：{getTodayISO()}</div>
        </div>

        <table className="w-full text-xs border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 p-2 text-left">日期</th>
              <th className="border border-gray-300 p-2 text-right">熱量 (kcal)</th>
              <th className="border border-gray-300 p-2 text-right">蛋白質 (g)</th>
              <th className="border border-gray-300 p-2 text-right">碳水 (g)</th>
              <th className="border border-gray-300 p-2 text-right">脂肪 (g)</th>
              <th className="border border-gray-300 p-2 text-right">纖維 (g)</th>
              <th className="border border-gray-300 p-2 text-right">飲水 (mL)</th>
            </tr>
          </thead>
          <tbody>
            {weeklyReportData.map((row) => (
              <tr key={row.date}>
                <td className="border border-gray-300 p-2 font-num">{row.date}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.sum.calories}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.sum.protein}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.sum.carbs}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.sum.fat}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.sum.fiber}</td>
                <td className="border border-gray-300 p-2 text-right font-num">{row.water}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-[11px] text-gray-600 pt-2">
          註：每日建議參考目標為 {dataset.targets.calories} kcal（蛋白質 {dataset.targets.protein}g / 碳水 {dataset.targets.carbs}g / 脂肪 {dataset.targets.fat}g / 飲水 {dataset.targets.waterMl}mL）。本平台提供一般營養資訊與健康管理參考，不能取代醫師或營養師的專業評估與個別化建議。
        </p>
      </section>

      {/* Two-Step Clear Data Confirmation Modal */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 no-print">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold">確認清除本機資料？</h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              此動作將會清除「{mode === 'demo' ? '展示模式' : '正式個人紀錄'}」中的所有飲食紀錄、飲水明細、體重歷史與餐次照片，且無法復原（建議先匯出 JSON 備份）。請在下方輸入 <strong>清除</strong> 以確認執行：
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="請輸入：清除"
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmClearOpen(false);
                  setConfirmText('');
                }}
                className="flex-1 min-h-[42px] rounded-xl border border-[var(--border-hairline)] text-xs font-medium"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="flex-1 min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
              >
                確定清除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
