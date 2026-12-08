import {
  ActivityLevel,
  FoodItem,
  FoodLogEntry,
  FoodUnit,
  NutritionTargets,
  SixGroupServings,
  UserProfile,
} from '../types/nutrition';

export const ACTIVITY_FACTORS: Record<ActivityLevel, { factor: number; label: string; desc: string }> = {
  sedentary: {
    factor: 1.2,
    label: '久坐少動',
    desc: '多數時間坐著讀書或辦公，幾乎無規律運動',
  },
  light: {
    factor: 1.375,
    label: '輕度活動',
    desc: '每週 1–3 天輕度運動或日常步行較多',
  },
  moderate: {
    factor: 1.55,
    label: '中度活動',
    desc: '每週 3–5 天中等強度運動（如快走、慢跑、球類）',
  },
  active: {
    factor: 1.725,
    label: '高度活動',
    desc: '每週 6–7 天規律高強度運動或體力勞動',
  },
  very_active: {
    factor: 1.9,
    label: '極高活動',
    desc: '每日高強度訓練或高體能消耗職業',
  },
};

export interface BMIClassification {
  bmi: number;
  label: string;
  statusTone: 'under' | 'normal' | 'over' | 'obese';
  isAdultApplicable: boolean;
  note: string;
}

export function calculateBMI(weightKg: number, heightCm: number, age: number): BMIClassification {
  const heightM = Math.max(0.5, heightCm / 100);
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (age < 18) {
    return {
      bmi,
      label: '未滿 18 歲（請對照兒童及青少年生長曲線）',
      statusTone: 'normal',
      isAdultApplicable: false,
      note: '依衛福部國健署指引，未滿 18 歲兒童及青少年應對照年齡與性別對應之 BMI 百分位曲線，不宜直接套用成人標準。',
    };
  }

  if (bmi < 18.5) {
    return {
      bmi,
      label: '體重過輕',
      statusTone: 'under',
      isAdultApplicable: true,
      note: '成人 BMI < 18.5（依衛福部國民健康署成人標準）。建議檢視日常熱量與蛋白質攝取是否充足。',
    };
  }
  if (bmi < 24.0) {
    return {
      bmi,
      label: '健康體位（正常範圍）',
      statusTone: 'normal',
      isAdultApplicable: true,
      note: '成人 BMI 18.5–23.9（依衛福部國民健康署成人標準），維持均衡飲食與規律活動即可。',
    };
  }
  if (bmi < 27.0) {
    return {
      bmi,
      label: '過重',
      statusTone: 'over',
      isAdultApplicable: true,
      note: '成人 BMI 24.0–26.9（依衛福部國民健康署成人標準）。可透過適度活動與均衡飲食調整。',
    };
  }
  if (bmi < 30.0) {
    return {
      bmi,
      label: '輕度肥胖',
      statusTone: 'obese',
      isAdultApplicable: true,
      note: '成人 BMI 27.0–29.9（依衛福部國民健康署成人標準）。建議搭配飲食紀錄與醫療／營養專業諮詢。',
    };
  }
  if (bmi < 35.0) {
    return {
      bmi,
      label: '中度肥胖',
      statusTone: 'obese',
      isAdultApplicable: true,
      note: '成人 BMI 30.0–34.9（依衛福部國民健康署成人標準）。建議尋求醫師或營養師進行個別化評估。',
    };
  }
  return {
    bmi,
    label: '重度肥胖',
    statusTone: 'obese',
    isAdultApplicable: true,
    note: '成人 BMI ≥ 35.0（依衛福部國民健康署成人標準）。建議尋求醫師或營養師進行個別化醫療評估。',
  };
}

/**
 * Mifflin-St Jeor Equation
 */
export function calculateBMR(profile: UserProfile): number {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  const raw = profile.sex === 'male' ? base + 5 : base - 161;
  return Math.max(800, Math.round(raw));
}

export function calculateTDEE(profile: UserProfile): number {
  const bmr = calculateBMR(profile);
  const factor = ACTIVITY_FACTORS[profile.activityLevel]?.factor ?? 1.375;
  return Math.round(bmr * factor);
}

export function isSpecialSafetyGroup(profile: UserProfile): {
  restricted: boolean;
  reason: string;
} {
  if (profile.age < 18) {
    return {
      restricted: true,
      reason: '您目前設定年齡未滿 18 歲，正值成長發育期，系統不建議套用一般成人減重熱量赤字，已維持均衡成長參考值。',
    };
  }
  if (profile.specialCondition === 'pregnant') {
    return {
      restricted: true,
      reason: '懷孕期間需滿足母體與胎兒營養需求，不適用一般減重熱量限制，請依婦產科醫師與營養師建議調整孕期營養。',
    };
  }
  if (profile.specialCondition === 'lactating') {
    return {
      restricted: true,
      reason: '哺乳期間熱量與水分需求較高，不適用一般減重熱量限制，請諮詢醫師或營養師進行個別化規劃。',
    };
  }
  if (profile.specialCondition === 'medical') {
    return {
      restricted: true,
      reason: '特殊疾病照護族群之熱量、蛋白質、鈉與水分限制具高度個別差異，本計算僅作一般參考，請務必遵從醫療團隊醫囑。',
    };
  }
  return { restricted: false, reason: '' };
}

export function calculateRecommendedTargets(profile: UserProfile): NutritionTargets {
  const bmr = calculateBMR(profile);
  const tdee = calculateTDEE(profile);
  const safety = isSpecialSafetyGroup(profile);

  let targetCalories = tdee;
  if (!safety.restricted) {
    if (profile.goal === 'lose') {
      // Gentle, sustainable deficit, never dropping below BMR
      targetCalories = Math.max(bmr, tdee - 350);
    } else if (profile.goal === 'gain') {
      targetCalories = tdee + 300;
    }
  }

  if (profile.specialCondition === 'pregnant') {
    targetCalories = tdee + 300;
  } else if (profile.specialCondition === 'lactating') {
    targetCalories = tdee + 450;
  }

  // Macro distribution based on dietary preference (within DRIs healthy range)
  let proteinRatio = 0.18;
  let fatRatio = 0.27;
  let carbsRatio = 0.55;

  if (profile.dietaryPreference === 'high_protein') {
    proteinRatio = 0.25;
    fatRatio = 0.27;
    carbsRatio = 0.48;
  } else if (profile.dietaryPreference === 'low_sugar_oil') {
    proteinRatio = 0.22;
    fatRatio = 0.23;
    carbsRatio = 0.55;
  }

  const protein = Math.round((targetCalories * proteinRatio) / 4);
  const carbs = Math.round((targetCalories * carbsRatio) / 4);
  const fat = Math.round((targetCalories * fatRatio) / 9);
  const fiber = targetCalories >= 2000 ? 28 : 25;
  const waterMl = Math.round(profile.weightKg * 32 / 50) * 50;

  return {
    calories: Math.round(targetCalories / 10) * 10,
    protein,
    carbs,
    fat,
    fiber,
    waterMl: Math.max(1500, Math.min(3500, waterMl)),
    isManualOverride: false,
  };
}

/**
 * Taiwan HPA "每日飲食指南 / 我的餐盤" recommended servings by calorie tier
 */
export function getSixGroupTargetsByCalories(targetCalories: number): SixGroupServings {
  if (targetCalories <= 1600) {
    return { grains: 2.5, protein: 4, vegetables: 3, fruits: 2, dairy: 1.5, fats: 4 };
  }
  if (targetCalories <= 1900) {
    return { grains: 3.0, protein: 5, vegetables: 3, fruits: 2, dairy: 1.5, fats: 5 };
  }
  if (targetCalories <= 2200) {
    return { grains: 3.5, protein: 6, vegetables: 4, fruits: 3, dairy: 1.5, fats: 6 };
  }
  return { grains: 4.0, protein: 7, vegetables: 5, fruits: 4, dairy: 2.0, fats: 7 };
}

export function scaleSixGroups(groups: SixGroupServings, ratio: number): SixGroupServings {
  const r = (v: number) => Number((v * ratio).toFixed(2));
  return {
    grains: r(groups.grains),
    protein: r(groups.protein),
    vegetables: r(groups.vegetables),
    fruits: r(groups.fruits),
    dairy: r(groups.dairy),
    fats: r(groups.fats),
  };
}

export function calculateFoodPortionNutrients(
  food: FoodItem,
  amount: number,
  unit: FoodUnit
): {
  ratio: number;
  gramsTotal: number;
  unitLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  sodium: number | null;
  sixGroups: SixGroupServings;
} {
  const safeAmount = Math.max(0.1, amount);
  let ratio = safeAmount;
  let gramsTotal = safeAmount * food.servingGrams;
  let unitLabel = food.servingLabel.replace(/^[\d.]+\s*/, '') || '份';

  if (unit === 'g') {
    ratio = safeAmount / Math.max(1, food.servingGrams);
    gramsTotal = safeAmount;
    unitLabel = 'g';
  } else if (unit === 'ml') {
    ratio = safeAmount / Math.max(1, food.servingGrams);
    gramsTotal = safeAmount;
    unitLabel = 'mL';
  } else if (unit === 'serving') {
    ratio = safeAmount;
    gramsTotal = safeAmount * food.servingGrams;
    unitLabel = '份';
  }

  const round1 = (v: number) => Math.round(v * 10) / 10;
  return {
    ratio,
    gramsTotal: Math.round(gramsTotal),
    unitLabel,
    calories: Math.round(food.calories * ratio),
    protein: round1(food.protein * ratio),
    carbs: round1(food.carbs * ratio),
    fat: round1(food.fat * ratio),
    fiber: food.fiber !== null ? round1(food.fiber * ratio) : null,
    sugar: food.sugar !== null ? round1(food.sugar * ratio) : null,
    sodium: food.sodium !== null ? Math.round(food.sodium * ratio) : null,
    sixGroups: scaleSixGroups(food.sixGroups, ratio),
  };
}

export interface DailyNutritionSummary {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  fiberKnownCount: number;
  sugar: number;
  sugarKnownCount: number;
  sodium: number;
  sodiumKnownCount: number;
  totalEntries: number;
  sixGroups: SixGroupServings;
}

export function summarizeFoodLogs(logs: FoodLogEntry[]): DailyNutritionSummary {
  const summary: DailyNutritionSummary = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    fiberKnownCount: 0,
    sugar: 0,
    sugarKnownCount: 0,
    sodium: 0,
    sodiumKnownCount: 0,
    totalEntries: logs.length,
    sixGroups: { grains: 0, protein: 0, vegetables: 0, fruits: 0, dairy: 0, fats: 0 },
  };

  for (const item of logs) {
    summary.calories += item.calories;
    summary.protein += item.protein;
    summary.carbs += item.carbs;
    summary.fat += item.fat;
    if (item.fiber !== null) {
      summary.fiber += item.fiber;
      summary.fiberKnownCount += 1;
    }
    if (item.sugar !== null) {
      summary.sugar += item.sugar;
      summary.sugarKnownCount += 1;
    }
    if (item.sodium !== null) {
      summary.sodium += item.sodium;
      summary.sodiumKnownCount += 1;
    }
    summary.sixGroups.grains += item.sixGroups.grains;
    summary.sixGroups.protein += item.sixGroups.protein;
    summary.sixGroups.vegetables += item.sixGroups.vegetables;
    summary.sixGroups.fruits += item.sixGroups.fruits;
    summary.sixGroups.dairy += item.sixGroups.dairy;
    summary.sixGroups.fats += item.sixGroups.fats;
  }

  summary.protein = Math.round(summary.protein * 10) / 10;
  summary.carbs = Math.round(summary.carbs * 10) / 10;
  summary.fat = Math.round(summary.fat * 10) / 10;
  summary.fiber = Math.round(summary.fiber * 10) / 10;
  summary.sugar = Math.round(summary.sugar * 10) / 10;
  summary.sodium = Math.round(summary.sodium);
  summary.sixGroups = {
    grains: Math.round(summary.sixGroups.grains * 10) / 10,
    protein: Math.round(summary.sixGroups.protein * 10) / 10,
    vegetables: Math.round(summary.sixGroups.vegetables * 10) / 10,
    fruits: Math.round(summary.sixGroups.fruits * 10) / 10,
    dairy: Math.round(summary.sixGroups.dairy * 10) / 10,
    fats: Math.round(summary.sixGroups.fats * 10) / 10,
  };

  return summary;
}

export interface NutritionInsight {
  id: string;
  level: 'info' | 'positive' | 'gentle_nudge';
  title: string;
  message: string;
}

export function generateDailyInsights(
  summary: DailyNutritionSummary,
  targets: NutritionTargets,
  waterTotalMl: number
): NutritionInsight[] {
  const insights: NutritionInsight[] = [];

  if (summary.totalEntries === 0 || summary.calories < 250) {
    insights.push({
      id: 'insufficient-data',
      level: 'info',
      title: '目前紀錄不足，暫時無法完整評估',
      message:
        '今日已記錄的餐點筆數或熱量尚少，持續記錄早、午、晚餐與飲水後，系統會為您整理更完整的營養攝取參考。',
    });
    if (waterTotalMl > 0 && waterTotalMl < targets.waterMl * 0.6) {
      insights.push({
        id: 'water-gentle',
        level: 'gentle_nudge',
        title: '記得適時補充水分',
        message: `今日目前已飲水 ${waterTotalMl} mL，距離設定目標 ${targets.waterMl} mL 還有一段距離，可分次小口補充。`,
      });
    }
    return insights;
  }

  // Protein check
  if (summary.protein < targets.protein * 0.7) {
    insights.push({
      id: 'protein-low',
      level: 'gentle_nudge',
      title: '蛋白質攝取尚可再補充',
      message: `根據目前已記錄的飲食，今日蛋白質攝取為 ${summary.protein} g（參考目標 ${targets.protein} g），下一餐可考慮適量搭配無糖豆漿、雞蛋、豆腐、魚類或雞胸肉。`,
    });
  } else if (summary.protein >= targets.protein * 0.85 && summary.protein <= targets.protein * 1.25) {
    insights.push({
      id: 'protein-good',
      level: 'positive',
      title: '蛋白質攝取接近目標',
      message: `今日已攝取 ${summary.protein} g 蛋白質，有助於維持肌肉與日常組織修復需求。`,
    });
  }

  // Vegetables check
  const sixTargets = getSixGroupTargetsByCalories(targets.calories);
  if (summary.sixGroups.vegetables < sixTargets.vegetables * 0.5) {
    insights.push({
      id: 'veg-low',
      level: 'gentle_nudge',
      title: '蔬菜攝取份數偏少',
      message: `今日蔬菜類紀錄約 ${summary.sixGroups.vegetables} 份（建議 ${sixTargets.vegetables} 份），建議下一餐多夾一份燙青菜、花椰菜或生菜沙拉，增加膳食纖維與植化素。`,
    });
  }

  // Fruits & Dairy check
  if (summary.sixGroups.fruits < 1) {
    insights.push({
      id: 'fruit-low',
      level: 'info',
      title: '可適量搭配新鮮水果',
      message: '今日尚未記錄水果類，飯後或點心時段可選擇芭樂、蘋果或奇異果等原態水果（約一個拳頭大小）。',
    });
  }

  // Sugar & Sodium gentle notice (only when enough items have known values)
  if (summary.sugarKnownCount > 0 && summary.sugar > 40) {
    insights.push({
      id: 'sugar-high',
      level: 'gentle_nudge',
      title: '精緻糖攝取量偏高',
      message: `目前已記錄項目中含糖量約 ${summary.sugar} g，建議含糖飲料改為無糖茶飲或鮮奶，減少額外游離糖負擔。`,
    });
  }

  if (summary.sodiumKnownCount > 0 && summary.sodium > 2200) {
    insights.push({
      id: 'sodium-high',
      level: 'gentle_nudge',
      title: '鈉攝取量接近每日上限參考',
      message: `目前已記錄餐點估算鈉含量約 ${summary.sodium} mg（成人每日建議參考上限 2400 mg），外食時可減少喝湯或沾醬，並搭配開水與蔬果。`,
    });
  }

  // Hydration check
  if (waterTotalMl < targets.waterMl * 0.75) {
    insights.push({
      id: 'water-nudge',
      level: 'gentle_nudge',
      title: '水分補充溫馨提醒',
      message: `今日飲水 ${waterTotalMl} mL / 目標 ${targets.waterMl} mL，建議分段補充開水，避免一次大量灌飲。`,
    });
  } else {
    insights.push({
      id: 'water-good',
      level: 'positive',
      title: '飲水節奏良好',
      message: `今日已飲水 ${waterTotalMl} mL，保持穩定水分攝取有助於代謝與專注力。`,
    });
  }

  return insights.slice(0, 4);
}
