export type AppPage =
  | 'dashboard'
  | 'diary'
  | 'analytics'
  | 'library'
  | 'profile'
  | 'about';

export type AppMode = 'user' | 'demo';

export type ThemeMode = 'light' | 'dark';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type BiologicalSex = 'male' | 'female';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type HealthGoal = 'maintain' | 'lose' | 'gain' | 'balanced';

export type SpecialCondition = 'none' | 'pregnant' | 'lactating' | 'medical';

export type DietaryPreference =
  | 'balanced'
  | 'high_protein'
  | 'vegetarian'
  | 'low_sugar_oil';

export type AllergenType =
  | '蛋類'
  | '乳製品'
  | '花生'
  | '堅果'
  | '大豆'
  | '含麩質穀物'
  | '魚類'
  | '甲殼類';

export type FoodCategory =
  | '主食穀物'
  | '豆魚蛋肉'
  | '蔬菜類'
  | '水果類'
  | '乳品類'
  | '油脂堅果'
  | '外食便當麵食'
  | '飲品與點心';

export type FoodUnit = 'default' | 'g' | 'ml' | 'serving';

export type DataSourceType = 'TFDA_REF' | 'LABEL_REF' | 'ESTIMATED' | 'USER_CUSTOM';

export interface SixGroupServings {
  grains: number; // 全穀雜糧類 (碗/份)
  protein: number; // 豆魚蛋肉類 (份)
  vegetables: number; // 蔬菜類 (份)
  fruits: number; // 水果類 (份)
  dairy: number; // 乳品類 (杯)
  fats: number; // 油脂與堅果種子類 (份)
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  servingLabel: string; // e.g., "1 碗" or "1 份"
  servingGrams: number; // grams or ml per default serving
  isLiquid?: boolean;
  calories: number; // kcal per default serving
  protein: number; // g
  carbs: number; // g
  fat: number; // g
  fiber: number | null; // g (null = 未提供官方或完整資料)
  sugar: number | null; // g
  sodium: number | null; // mg
  dataSource: DataSourceType;
  sourceNote: string;
  sixGroups: SixGroupServings;
  tags: string[]; // e.g. 'high-protein', 'budget', 'convenience-store', 'eating-out', 'vegetarian', 'balanced'
  allergens: AllergenType[];
  allergenNoteComplete: boolean;
  isCustom?: boolean;
}

export interface FoodLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealType: MealType;
  foodId: string;
  foodName: string;
  category: FoodCategory;
  amount: number; // numeric quantity
  unit: FoodUnit;
  unitLabel: string; // e.g., "碗", "g", "mL", "份"
  gramsTotal: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  sodium: number | null;
  sixGroups: SixGroupServings;
  dataSource: DataSourceType;
  createdAt: string;
}

export interface WaterLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amountMl: number;
  time: string; // HH:mm
  createdAt: string;
}

export interface WeightLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export interface MealMetaNote {
  key: string; // `${date}_${mealType}`
  date: string;
  mealType: MealType;
  note: string;
  photoId?: string;
}

export interface NutritionTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  waterMl: number;
  isManualOverride: boolean;
}

export interface UserProfile {
  name: string;
  avatarUrl: string;
  age: number;
  sex: BiologicalSex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: HealthGoal;
  specialCondition: SpecialCondition;
  dietaryPreference: DietaryPreference;
  allergens: AllergenType[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  tasks: string;
}

export interface ProjectInfo {
  courseName: string;
  department: string;
  semester: string;
  deployUrl: string;
  githubUrl: string;
  members: TeamMember[];
}

export interface AppDataset {
  profile: UserProfile;
  targets: NutritionTargets;
  foodLogs: FoodLogEntry[];
  waterLogs: WaterLogEntry[];
  weightLogs: WeightLogEntry[];
  mealNotes: Record<string, MealMetaNote>;
  customFoods: FoodItem[];
  favoriteFoodIds: string[];
  onboardingCompleted: boolean;
  projectInfo: ProjectInfo;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: '基礎飲食架構' | '營養素解析' | '熱量與體位' | '外食與標籤' | '迷思破解';
  readMinutes: number;
  summary: string;
  coverImage: string;
  sections: {
    heading: string;
    body: string[];
    bullets?: string[];
  }[];
  applicableScope: string;
  sources: {
    title: string;
    org: string;
    url: string;
  }[];
}
