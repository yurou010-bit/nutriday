import {
  AppDataset,
  AppMode,
  FoodItem,
  FoodLogEntry,
  MealMetaNote,
  MealType,
  ThemeMode,
  UserProfile,
  WaterLogEntry,
  WeightLogEntry,
} from '../types/nutrition';
import { TAIWAN_FOODS } from '../data/taiwanFoods';
import {
  calculateFoodPortionNutrients,
  calculateRecommendedTargets,
} from './nutritionMath';

const STORAGE_KEYS = {
  MODE: 'nutriday_app_mode_v1',
  THEME: 'nutriday_theme_v1',
  USER_DATA: 'nutriday_user_dataset_v1',
  DEMO_DATA: 'nutriday_demo_dataset_v1',
};

export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_profile_default_1795498902130.jpg';

export function getTodayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysISO(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  const ny = dt.getFullYear();
  const nm = String(dt.getMonth() + 1).padStart(2, '0');
  const nd = String(dt.getDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const w = weekdays[dt.getDay()];
  const today = getTodayISO();
  if (iso === today) return `${m}月${d}日（今天 · 週${w}）`;
  if (iso === addDaysISO(today, -1)) return `${m}月${d}日（昨天 · 週${w}）`;
  return `${y}年${m}月${d}日（週${w}）`;
}

export function formatShortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${m}/${d}`;
}

export function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 11) return '早安';
  if (h < 14) return '午安';
  if (h < 18) return '下午好';
  return '晚安';
}

export function createDefaultUserDataset(): AppDataset {
  const profile: UserProfile = {
    name: '使用者',
    avatarUrl: DEFAULT_AVATAR_URL,
    age: 21,
    sex: 'female',
    heightCm: 162,
    weightKg: 54,
    activityLevel: 'light',
    goal: 'balanced',
    specialCondition: 'none',
    dietaryPreference: 'balanced',
    allergens: [],
  };

  return {
    profile,
    targets: calculateRecommendedTargets(profile),
    foodLogs: [],
    waterLogs: [],
    weightLogs: [{ id: 'wt-init', date: getTodayISO(), weightKg: 54, note: '初始紀錄' }],
    mealNotes: {},
    customFoods: [],
    favoriteFoodIds: ['tw-sweet-potato', 'tw-tea-egg', 'tw-unsweetened-soy-milk', 'tw-healthy-chicken-bento', 'tw-guava'],
    onboardingCompleted: false,
    projectInfo: {
      courseName: '大學醫護網頁設計與創作 期末專題',
      department: '護理／健康資訊相關學系（可自行編輯）',
      semester: '114 學年度',
      deployUrl: '',
      githubUrl: '',
      members: [
        { id: 'm1', name: '', role: 'UI/UX 視覺設計與前端切版', tasks: '版面規範、響應式導覽、深淺色主題設計' },
        { id: 'm2', name: '', role: '營養演算法與資料架構', tasks: '食物資料庫建置、Mifflin-St Jeor 計算、本機儲存整合' },
        { id: 'm3', name: '', role: '衛教內容與護理專業審查', tasks: '國健署資料整理、營養知識撰寫、健康識能文案校訂' },
      ],
    },
  };
}

function makeDemoLog(
  date: string,
  mealType: MealType,
  foodId: string,
  amount: number,
  idx: number
): FoodLogEntry {
  const food: FoodItem = TAIWAN_FOODS.find((f) => f.id === foodId) ?? TAIWAN_FOODS[0];
  const calc = calculateFoodPortionNutrients(food, amount, 'default');
  return {
    id: `demo-log-${date}-${mealType}-${idx}`,
    date,
    mealType,
    foodId: food.id,
    foodName: food.name,
    category: food.category,
    amount,
    unit: 'default',
    unitLabel: calc.unitLabel,
    gramsTotal: calc.gramsTotal,
    calories: calc.calories,
    protein: calc.protein,
    carbs: calc.carbs,
    fat: calc.fat,
    fiber: calc.fiber,
    sugar: calc.sugar,
    sodium: calc.sodium,
    sixGroups: calc.sixGroups,
    dataSource: food.dataSource,
    createdAt: `${date}T12:00:00.000Z`,
  };
}

export function createDemoDataset(): AppDataset {
  const today = getTodayISO();
  const profile: UserProfile = {
    name: '陳小安（展示範例）',
    avatarUrl: DEFAULT_AVATAR_URL,
    age: 21,
    sex: 'female',
    heightCm: 163,
    weightKg: 55.2,
    activityLevel: 'moderate',
    goal: 'balanced',
    specialCondition: 'none',
    dietaryPreference: 'balanced',
    allergens: ['甲殼類'],
  };

  const foodLogs: FoodLogEntry[] = [];
  const waterLogs: WaterLogEntry[] = [];
  const weightLogs: WeightLogEntry[] = [];
  const mealNotes: Record<string, MealMetaNote> = {};

  const mealTemplates: Array<{
    breakfast: [string, number][];
    lunch: [string, number][];
    dinner: [string, number][];
    snack: [string, number][];
    waterTimes: [string, number][];
  }> = [
    {
      breakfast: [['tw-sweet-potato', 1], ['tw-tea-egg', 1], ['tw-unsweetened-soy-milk', 1]],
      lunch: [['tw-healthy-chicken-bento', 1], ['tw-guava', 1]],
      dinner: [['tw-brown-rice', 0.8], ['tw-salmon', 1], ['tw-broccoli', 1.2], ['tw-firm-tofu', 0.6]],
      snack: [['tw-unsweetened-yogurt', 1], ['tw-mixed-nuts', 1]],
      waterTimes: [['08:30', 300], ['10:45', 350], ['13:30', 400], ['16:20', 350], ['20:00', 300]],
    },
    {
      breakfast: [['tw-egg-pancake-tuna', 1], ['tw-lowfat-milk', 1]],
      lunch: [['tw-chicken-leg-bento', 1], ['tw-unsweetened-green-tea', 1]],
      dinner: [['tw-soup-noodles-veg', 1], ['tw-water-spinach', 1], ['tw-boiled-egg', 1]],
      snack: [['tw-apple', 1]],
      waterTimes: [['09:00', 250], ['11:30', 300], ['14:30', 500], ['18:00', 350], ['21:00', 250]],
    },
    {
      breakfast: [['tw-onigiri-salmon', 1], ['tw-high-fiber-soy-milk', 1], ['tw-banana', 1]],
      lunch: [['tw-turkey-rice', 1], ['tw-sweet-potato-leaf', 1], ['tw-dried-tofu', 1], ['tw-clams-soup', 1]],
      dinner: [['tw-sc-chicken-salad', 1], ['tw-quinoa-rice', 0.8], ['tw-kiwi', 1]],
      snack: [['tw-greek-yogurt', 1], ['tw-almonds', 1]],
      waterTimes: [['08:15', 300], ['10:30', 400], ['13:15', 350], ['16:00', 450], ['19:30', 350]],
    },
    {
      breakfast: [['tw-wheat-toast', 2], ['tw-poached-egg', 1], ['tw-latte-unsweetened', 1]],
      lunch: [['tw-beef-noodle-clear', 1], ['tw-bok-choy', 1]],
      dinner: [['tw-veggie-bento', 1], ['tw-papaya', 1]],
      snack: [['tw-boba-fresh-milk-less-sugar', 1]],
      waterTimes: [['09:10', 250], ['12:00', 300], ['15:20', 400], ['19:00', 350]],
    },
  ];

  for (let dayOffset = 13; dayOffset >= 0; dayOffset--) {
    const d = addDaysISO(today, -dayOffset);
    const tpl = mealTemplates[dayOffset % mealTemplates.length];

    // Today has breakfast, lunch, snack logged so user can still test adding dinner or water!
    const includeDinner = dayOffset > 0;

    tpl.breakfast.forEach(([fid, amt], i) => foodLogs.push(makeDemoLog(d, 'breakfast', fid, amt, i)));
    tpl.lunch.forEach(([fid, amt], i) => foodLogs.push(makeDemoLog(d, 'lunch', fid, amt, i)));
    if (includeDinner) {
      tpl.dinner.forEach(([fid, amt], i) => foodLogs.push(makeDemoLog(d, 'dinner', fid, amt, i)));
    }
    tpl.snack.forEach(([fid, amt], i) => foodLogs.push(makeDemoLog(d, 'snack', fid, amt, i)));

    const waterList = dayOffset === 0 ? tpl.waterTimes.slice(0, 3) : tpl.waterTimes;
    waterList.forEach(([t, ml], i) => {
      waterLogs.push({
        id: `demo-w-${d}-${i}`,
        date: d,
        amountMl: ml,
        time: t,
        createdAt: `${d}T${t}:00.000Z`,
      });
    });

    if (dayOffset % 2 === 0 || dayOffset === 0) {
      const wVal = Number((55.8 - (13 - dayOffset) * 0.045 + ((dayOffset % 3) - 1) * 0.1).toFixed(1));
      weightLogs.push({
        id: `demo-wt-${d}`,
        date: d,
        weightKg: wVal,
        note: dayOffset === 0 ? '晨間空腹量測' : undefined,
      });
    }
  }

  mealNotes[`${today}_breakfast`] = {
    key: `${today}_breakfast`,
    date: today,
    mealType: 'breakfast',
    note: '超商快速組合，早八課前吃完很有飽足感。',
  };
  mealNotes[`${today}_lunch`] = {
    key: `${today}_lunch`,
    date: today,
    mealType: 'lunch',
    note: '健康餐盒飯量吃剛好，餐後補半顆芭樂。',
  };

  return {
    profile,
    targets: calculateRecommendedTargets(profile),
    foodLogs,
    waterLogs,
    weightLogs,
    mealNotes,
    customFoods: [],
    favoriteFoodIds: ['tw-sweet-potato', 'tw-tea-egg', 'tw-unsweetened-soy-milk', 'tw-healthy-chicken-bento', 'tw-guava'],
    onboardingCompleted: true,
    projectInfo: createDefaultUserDataset().projectInfo,
  };
}

export function loadAppMode(): AppMode {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.MODE);
    return val === 'demo' ? 'demo' : 'user';
  } catch {
    return 'user';
  }
}

export function saveAppMode(mode: AppMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MODE, mode);
  } catch {
    // ignore
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function loadDataset(mode: AppMode): AppDataset {
  const key = mode === 'demo' ? STORAGE_KEYS.DEMO_DATA : STORAGE_KEYS.USER_DATA;
  const fallbackBase = mode === 'demo' ? createDemoDataset() : createDefaultUserDataset();
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppDataset>;
      if (parsed && parsed.profile && parsed.targets && Array.isArray(parsed.foodLogs)) {
        return {
          ...fallbackBase,
          ...parsed,
          profile: { ...fallbackBase.profile, ...parsed.profile },
          targets: { ...fallbackBase.targets, ...parsed.targets },
          waterLogs: Array.isArray(parsed.waterLogs) ? parsed.waterLogs : fallbackBase.waterLogs,
          weightLogs: Array.isArray(parsed.weightLogs) ? parsed.weightLogs : fallbackBase.weightLogs,
          mealNotes: parsed.mealNotes && typeof parsed.mealNotes === 'object' ? parsed.mealNotes : {},
          customFoods: Array.isArray(parsed.customFoods) ? parsed.customFoods : [],
          favoriteFoodIds: Array.isArray(parsed.favoriteFoodIds)
            ? parsed.favoriteFoodIds
            : fallbackBase.favoriteFoodIds,
          projectInfo: {
            ...fallbackBase.projectInfo,
            ...(parsed.projectInfo ?? {}),
            members: Array.isArray(parsed.projectInfo?.members)
              ? parsed.projectInfo.members
              : fallbackBase.projectInfo.members,
          },
        };
      }
    }
  } catch {
    // ignore corrupted JSON and reset cleanly
  }
  saveDataset(mode, fallbackBase);
  return fallbackBase;
}

export function saveDataset(mode: AppMode, dataset: AppDataset): void {
  const key = mode === 'demo' ? STORAGE_KEYS.DEMO_DATA : STORAGE_KEYS.USER_DATA;
  try {
    localStorage.setItem(key, JSON.stringify(dataset));
  } catch {
    // storage quota fallback
  }
}

export function resetDataset(mode: AppMode): AppDataset {
  const fresh = mode === 'demo' ? createDemoDataset() : createDefaultUserDataset();
  saveDataset(mode, fresh);
  return fresh;
}

export function exportFoodLogsCSV(foodLogs: FoodLogEntry[], userName: string): void {
  const mealNames: Record<MealType, string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '點心',
  };
  const headers = [
    '日期',
    '餐別',
    '食物名稱',
    '分類',
    '份量',
    '單位',
    '約重(g/mL)',
    '熱量(kcal)',
    '蛋白質(g)',
    '碳水化合物(g)',
    '脂肪(g)',
    '膳食纖維(g)',
    '糖(g)',
    '鈉(mg)',
    '資料來源',
  ];

  const escapeCsv = (val: string | number | null) => {
    if (val === null || val === undefined) return '未提供';
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = [...foodLogs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((log) =>
      [
        log.date,
        mealNames[log.mealType],
        log.foodName,
        log.category,
        log.amount,
        log.unitLabel,
        log.gramsTotal,
        log.calories,
        log.protein,
        log.carbs,
        log.fat,
        log.fiber,
        log.sugar,
        log.sodium,
        log.dataSource,
      ]
        .map(escapeCsv)
        .join(',')
    );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NutriDay_${userName}_飲食紀錄_${getTodayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportDatasetJSON(dataset: AppDataset, mode: AppMode): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'NutriDay 每日營養',
    mode,
    data: dataset,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NutriDay_完整備份_${getTodayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validateImportedDataset(rawText: string): AppDataset | null {
  try {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.data ?? parsed;
    if (
      candidate &&
      typeof candidate === 'object' &&
      candidate.profile &&
      typeof candidate.profile.age === 'number' &&
      candidate.targets &&
      typeof candidate.targets.calories === 'number' &&
      Array.isArray(candidate.foodLogs) &&
      Array.isArray(candidate.waterLogs)
    ) {
      return candidate as AppDataset;
    }
    return null;
  } catch {
    return null;
  }
}
