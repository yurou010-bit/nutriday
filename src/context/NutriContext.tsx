import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppDataset,
  AppMode,
  AppPage,
  FoodItem,
  FoodLogEntry,
  FoodUnit,
  MealType,
  NutritionTargets,
  ProjectInfo,
  ThemeMode,
  UserProfile,
  WaterLogEntry,
  WeightLogEntry,
} from '../types/nutrition';
import { TAIWAN_FOODS } from '../data/taiwanFoods';
import {
  calculateFoodPortionNutrients,
  calculateRecommendedTargets,
} from '../utils/nutritionMath';
import {
  createDemoDataset,
  getTodayISO,
  loadAppMode,
  loadDataset,
  loadThemeMode,
  resetDataset,
  saveAppMode,
  saveDataset,
  saveThemeMode,
} from '../utils/storage';
import { clearMealPhotosByMode, deleteMealPhoto } from '../utils/indexedDb';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface NutriContextValue {
  mode: AppMode;
  theme: ThemeMode;
  activePage: AppPage;
  selectedDate: string;
  dataset: AppDataset;
  allFoods: FoodItem[];
  toasts: ToastMessage[];
  setActivePage: (page: AppPage) => void;
  setSelectedDate: (date: string) => void;
  toggleTheme: () => void;
  switchMode: (nextMode: AppMode, reloadFreshDemo?: boolean) => void;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;

  // Profile & Targets
  updateProfile: (profile: UserProfile, recalcTargets?: boolean) => void;
  updateTargets: (targets: NutritionTargets) => void;
  resetTargetsToFormula: () => void;
  completeOnboarding: () => void;
  reopenOnboarding: () => void;
  updateProjectInfo: (info: ProjectInfo) => void;

  // Food CRUD
  addFoodLog: (params: {
    date: string;
    mealType: MealType;
    food: FoodItem;
    amount: number;
    unit: FoodUnit;
  }) => void;
  updateFoodLog: (
    logId: string,
    updates: { mealType: MealType; amount: number; unit: FoodUnit }
  ) => void;
  deleteFoodLog: (logId: string) => void;
  copyMealFromDate: (sourceDate: string, sourceMeal: MealType, targetDate: string, targetMeal: MealType) => number;

  // Custom foods & Favorites
  addCustomFood: (food: FoodItem) => void;
  deleteCustomFood: (foodId: string) => void;
  toggleFavoriteFood: (foodId: string) => void;

  // Meal Notes & Photos
  updateMealNote: (date: string, mealType: MealType, note: string) => void;
  setMealPhotoId: (date: string, mealType: MealType, photoId: string | undefined) => void;

  // Water CRUD
  addWaterLog: (date: string, amountMl: number, time?: string) => void;
  updateWaterLog: (id: string, amountMl: number, time: string) => void;
  deleteWaterLog: (id: string) => void;

  // Weight CRUD
  addWeightLog: (date: string, weightKg: number, note?: string) => void;
  deleteWeightLog: (id: string) => void;

  // Backup & Reset
  importFullDataset: (imported: AppDataset) => void;
  clearCurrentModeData: () => Promise<void>;
}

const NutriContext = createContext<NutriContextValue | null>(null);

export const NutriProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode>(() => loadAppMode());
  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeMode());
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayISO());
  const [dataset, setDataset] = useState<AppDataset>(() => loadDataset(loadAppMode()));
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemeMode(theme);
  }, [theme]);

  const updateAndPersist = useCallback(
    (updater: (prev: AppDataset) => AppDataset) => {
      setDataset((prev) => {
        const next = updater(prev);
        saveDataset(mode, next);
        return next;
      });
    },
    [mode]
  );

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const switchMode = useCallback(
    (nextMode: AppMode, reloadFreshDemo = false) => {
      saveAppMode(nextMode);
      setMode(nextMode);
      if (nextMode === 'demo' && reloadFreshDemo) {
        const freshDemo = createDemoDataset();
        saveDataset('demo', freshDemo);
        setDataset(freshDemo);
      } else {
        setDataset(loadDataset(nextMode));
      }
      setSelectedDate(getTodayISO());
      showToast(
        nextMode === 'demo'
          ? '已切換至「展示模式」（範例資料與您的正式紀錄分開儲存）'
          : '已切換回您的「正式個人紀錄」',
        'info'
      );
    },
    [showToast]
  );

  const allFoods = useMemo(() => {
    return [...dataset.customFoods, ...TAIWAN_FOODS];
  }, [dataset.customFoods]);

  const updateProfile = useCallback(
    (profile: UserProfile, recalcTargets = true) => {
      updateAndPersist((prev) => ({
        ...prev,
        profile,
        targets:
          recalcTargets && !prev.targets.isManualOverride
            ? calculateRecommendedTargets(profile)
            : prev.targets,
      }));
      showToast('個人健康資料已更新');
    },
    [updateAndPersist, showToast]
  );

  const updateTargets = useCallback(
    (targets: NutritionTargets) => {
      updateAndPersist((prev) => ({
        ...prev,
        targets,
      }));
      showToast('每日營養目標已儲存');
    },
    [updateAndPersist, showToast]
  );

  const resetTargetsToFormula = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      targets: calculateRecommendedTargets(prev.profile),
    }));
    showToast('已重設為公式計算建議值', 'info');
  }, [updateAndPersist, showToast]);

  const completeOnboarding = useCallback(() => {
    updateAndPersist((prev) => ({ ...prev, onboardingCompleted: true }));
  }, [updateAndPersist]);

  const reopenOnboarding = useCallback(() => {
    updateAndPersist((prev) => ({ ...prev, onboardingCompleted: false }));
  }, [updateAndPersist]);

  const updateProjectInfo = useCallback(
    (projectInfo: ProjectInfo) => {
      updateAndPersist((prev) => ({ ...prev, projectInfo }));
      showToast('專題欄位資料已儲存');
    },
    [updateAndPersist, showToast]
  );

  const addFoodLog = useCallback(
    ({
      date,
      mealType,
      food,
      amount,
      unit,
    }: {
      date: string;
      mealType: MealType;
      food: FoodItem;
      amount: number;
      unit: FoodUnit;
    }) => {
      const calc = calculateFoodPortionNutrients(food, amount, unit);
      const entry: FoodLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        mealType,
        foodId: food.id,
        foodName: food.name,
        category: food.category,
        amount,
        unit,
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
        createdAt: new Date().toISOString(),
      };
      updateAndPersist((prev) => ({
        ...prev,
        foodLogs: [...prev.foodLogs, entry],
      }));
      showToast(`已新增「${food.name}」`);
    },
    [updateAndPersist, showToast]
  );

  const updateFoodLog = useCallback(
    (logId: string, updates: { mealType: MealType; amount: number; unit: FoodUnit }) => {
      updateAndPersist((prev) => ({
        ...prev,
        foodLogs: prev.foodLogs.map((log) => {
          if (log.id !== logId) return log;
          const food = [...prev.customFoods, ...TAIWAN_FOODS].find((f) => f.id === log.foodId);
          if (!food) {
            // Scale proportionally if custom food was removed
            const factor = updates.amount / Math.max(0.1, log.amount);
            return {
              ...log,
              mealType: updates.mealType,
              amount: updates.amount,
              calories: Math.round(log.calories * factor),
              protein: Math.round(log.protein * factor * 10) / 10,
              carbs: Math.round(log.carbs * factor * 10) / 10,
              fat: Math.round(log.fat * factor * 10) / 10,
            };
          }
          const calc = calculateFoodPortionNutrients(food, updates.amount, updates.unit);
          return {
            ...log,
            mealType: updates.mealType,
            amount: updates.amount,
            unit: updates.unit,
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
          };
        }),
      }));
      showToast('飲食紀錄已更新');
    },
    [updateAndPersist, showToast]
  );

  const deleteFoodLog = useCallback(
    (logId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        foodLogs: prev.foodLogs.filter((l) => l.id !== logId),
      }));
      showToast('已刪除該筆飲食紀錄', 'info');
    },
    [updateAndPersist, showToast]
  );

  const copyMealFromDate = useCallback(
    (sourceDate: string, sourceMeal: MealType, targetDate: string, targetMeal: MealType) => {
      let copiedCount = 0;
      updateAndPersist((prev) => {
        const sources = prev.foodLogs.filter(
          (l) => l.date === sourceDate && l.mealType === sourceMeal
        );
        copiedCount = sources.length;
        if (sources.length === 0) return prev;
        const clones: FoodLogEntry[] = sources.map((item, idx) => ({
          ...item,
          id: `log-copy-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
          date: targetDate,
          mealType: targetMeal,
          createdAt: new Date().toISOString(),
        }));
        return {
          ...prev,
          foodLogs: [...prev.foodLogs, ...clones],
        };
      });
      if (copiedCount > 0) {
        showToast(`已複製 ${copiedCount} 筆餐點至 ${targetDate}`);
      } else {
        showToast('該日此時段沒有可複製的飲食紀錄', 'error');
      }
      return copiedCount;
    },
    [updateAndPersist, showToast]
  );

  const addCustomFood = useCallback(
    (food: FoodItem) => {
      updateAndPersist((prev) => ({
        ...prev,
        customFoods: [food, ...prev.customFoods],
      }));
      showToast(`已建立自訂食物「${food.name}」`);
    },
    [updateAndPersist, showToast]
  );

  const deleteCustomFood = useCallback(
    (foodId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        customFoods: prev.customFoods.filter((f) => f.id !== foodId),
      }));
      showToast('已移除自訂食物', 'info');
    },
    [updateAndPersist, showToast]
  );

  const toggleFavoriteFood = useCallback(
    (foodId: string) => {
      updateAndPersist((prev) => {
        const exists = prev.favoriteFoodIds.includes(foodId);
        return {
          ...prev,
          favoriteFoodIds: exists
            ? prev.favoriteFoodIds.filter((id) => id !== foodId)
            : [...prev.favoriteFoodIds, foodId],
        };
      });
    },
    [updateAndPersist]
  );

  const updateMealNote = useCallback(
    (date: string, mealType: MealType, note: string) => {
      const key = `${date}_${mealType}`;
      updateAndPersist((prev) => ({
        ...prev,
        mealNotes: {
          ...prev.mealNotes,
          [key]: {
            key,
            date,
            mealType,
            note,
            photoId: prev.mealNotes[key]?.photoId,
          },
        },
      }));
      showToast('餐次備註已儲存');
    },
    [updateAndPersist, showToast]
  );

  const setMealPhotoId = useCallback(
    (date: string, mealType: MealType, photoId: string | undefined) => {
      const key = `${date}_${mealType}`;
      const existingPhotoId = dataset.mealNotes[key]?.photoId;
      if (existingPhotoId && existingPhotoId !== photoId) {
        void deleteMealPhoto(existingPhotoId);
      }
      updateAndPersist((prev) => ({
        ...prev,
        mealNotes: {
          ...prev.mealNotes,
          [key]: {
            key,
            date,
            mealType,
            note: prev.mealNotes[key]?.note ?? '',
            photoId,
          },
        },
      }));
    },
    [dataset.mealNotes, updateAndPersist]
  );

  const addWaterLog = useCallback(
    (date: string, amountMl: number, time?: string) => {
      const now = new Date();
      const hhmm =
        time ??
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const entry: WaterLogEntry = {
        id: `water-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        amountMl: Math.round(amountMl),
        time: hhmm,
        createdAt: now.toISOString(),
      };
      updateAndPersist((prev) => ({
        ...prev,
        waterLogs: [...prev.waterLogs, entry],
      }));
      showToast(`已記錄飲水 +${Math.round(amountMl)} mL`);
    },
    [updateAndPersist, showToast]
  );

  const updateWaterLog = useCallback(
    (id: string, amountMl: number, time: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        waterLogs: prev.waterLogs.map((w) =>
          w.id === id ? { ...w, amountMl: Math.round(amountMl), time } : w
        ),
      }));
      showToast('飲水紀錄已修改');
    },
    [updateAndPersist, showToast]
  );

  const deleteWaterLog = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        waterLogs: prev.waterLogs.filter((w) => w.id !== id),
      }));
      showToast('已刪除該筆飲水紀錄', 'info');
    },
    [updateAndPersist, showToast]
  );

  const addWeightLog = useCallback(
    (date: string, weightKg: number, note?: string) => {
      const rounded = Math.round(weightKg * 10) / 10;
      const entry: WeightLogEntry = {
        id: `wt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        weightKg: rounded,
        note,
      };
      updateAndPersist((prev) => {
        const filtered = prev.weightLogs.filter((w) => w.date !== date);
        const updatedProfile = { ...prev.profile, weightKg: rounded };
        return {
          ...prev,
          profile: updatedProfile,
          targets: prev.targets.isManualOverride
            ? prev.targets
            : calculateRecommendedTargets(updatedProfile),
          weightLogs: [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date)),
        };
      });
      showToast(`已記錄體重 ${rounded} kg`);
    },
    [updateAndPersist, showToast]
  );

  const deleteWeightLog = useCallback(
    (id: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        weightLogs: prev.weightLogs.filter((w) => w.id !== id),
      }));
      showToast('已刪除體重紀錄', 'info');
    },
    [updateAndPersist, showToast]
  );

  const importFullDataset = useCallback(
    (imported: AppDataset) => {
      saveDataset(mode, imported);
      setDataset(imported);
      showToast('JSON 備份已成功匯入並套用');
    },
    [mode, showToast]
  );

  const clearCurrentModeData = useCallback(async () => {
    await clearMealPhotosByMode(mode);
    const fresh = resetDataset(mode);
    setDataset(fresh);
    showToast(
      mode === 'demo' ? '展示資料已重置為預設範例' : '已清除本機所有個人紀錄',
      'info'
    );
  }, [mode, showToast]);

  return (
    <NutriContext.Provider
      value={{
        mode,
        theme,
        activePage,
        selectedDate,
        dataset,
        allFoods,
        toasts,
        setActivePage,
        setSelectedDate,
        toggleTheme,
        switchMode,
        showToast,
        dismissToast,
        updateProfile,
        updateTargets,
        resetTargetsToFormula,
        completeOnboarding,
        reopenOnboarding,
        updateProjectInfo,
        addFoodLog,
        updateFoodLog,
        deleteFoodLog,
        copyMealFromDate,
        addCustomFood,
        deleteCustomFood,
        toggleFavoriteFood,
        updateMealNote,
        setMealPhotoId,
        addWaterLog,
        updateWaterLog,
        deleteWaterLog,
        addWeightLog,
        deleteWeightLog,
        importFullDataset,
        clearCurrentModeData,
      }}
    >
      {children}
    </NutriContext.Provider>
  );
};

export function useNutri(): NutriContextValue {
  const ctx = useContext(NutriContext);
  if (!ctx) throw new Error('useNutri must be used within NutriProvider');
  return ctx;
}
