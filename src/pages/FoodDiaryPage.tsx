import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import { MEAL_COMBO_RECOMMENDATIONS } from '../data/taiwanFoods';
import { FoodLogEntry, FoodUnit, MealType } from '../types/nutrition';
import { summarizeFoodLogs } from '../utils/nutritionMath';
import { addDaysISO, formatDisplayDate } from '../utils/storage';
import { compressImageFile, getMealPhoto, saveMealPhoto } from '../utils/indexedDb';
import { FoodPickerModal } from '../components/FoodPickerModal';
import { FOOD_PHOTOS, FoodCategoryVisual } from '../components/FoodVisual';

const MEAL_TABS: Array<{ id: MealType; label: string }> = [
  { id: 'breakfast', label: '早餐' },
  { id: 'lunch', label: '午餐' },
  { id: 'dinner', label: '晚餐' },
  { id: 'snack', label: '點心' },
];

const COMBO_CATEGORIES = [
  '全部',
  '高蛋白餐點',
  '均衡飲食餐點',
  '大學生平價餐點',
  '超商健康餐點組合',
  '外食族餐點選擇',
  '蔬食選項',
] as const;

export const FoodDiaryPage: React.FC = () => {
  const {
    dataset,
    allFoods,
    mode,
    selectedDate,
    setSelectedDate,
    addFoodLog,
    updateFoodLog,
    deleteFoodLog,
    copyMealFromDate,
    updateMealNote,
    setMealPhotoId,
    showToast,
  } = useNutri();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMeal, setPickerMeal] = useState<MealType>('breakfast');

  // Edit entry state
  const [editingEntry, setEditingEntry] = useState<FoodLogEntry | null>(null);
  const [editAmount, setEditAmount] = useState('1');
  const [editUnit, setEditUnit] = useState<FoodUnit>('default');
  const [editMealType, setEditMealType] = useState<MealType>('breakfast');

  // Copy meal modal state
  const [copyModalOpen, setCopyModalOpen] = useState(false);
  const [copySourceDate, setCopySourceDate] = useState(() => addDaysISO(selectedDate, -1));
  const [copySourceMeal, setCopySourceMeal] = useState<MealType>('lunch');
  const [copyTargetMeal, setCopyTargetMeal] = useState<MealType>('lunch');

  // Meal notes & photos state
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});

  // Smart recommendations filter
  const [comboFilter, setComboFilter] = useState<(typeof COMBO_CATEGORIES)[number]>('全部');
  const [comboTargetMeal, setComboTargetMeal] = useState<MealType>('lunch');

  const dayLogs = useMemo(
    () => dataset.foodLogs.filter((l) => l.date === selectedDate),
    [dataset.foodLogs, selectedDate]
  );

  const summary = useMemo(() => summarizeFoodLogs(dayLogs), [dayLogs]);
  const remainingCalories = dataset.targets.calories - summary.calories;

  // Load notes & IndexedDB meal photos for selectedDate
  useEffect(() => {
    const nextDrafts: Record<string, string> = {};
    MEAL_TABS.forEach((m) => {
      const key = `${selectedDate}_${m.id}`;
      nextDrafts[key] = dataset.mealNotes[key]?.note ?? '';
    });
    setNoteDrafts(nextDrafts);

    let cancelled = false;
    const loadPhotos = async () => {
      const loaded: Record<string, string> = {};
      for (const m of MEAL_TABS) {
        const key = `${selectedDate}_${m.id}`;
        const photoId = dataset.mealNotes[key]?.photoId;
        if (photoId) {
          const dataUrl = await getMealPhoto(photoId);
          if (dataUrl) loaded[key] = dataUrl;
        }
      }
      if (!cancelled) setPhotoUrls(loaded);
    };
    void loadPhotos();
    return () => {
      cancelled = true;
    };
  }, [dataset.mealNotes, selectedDate]);

  const handleOpenAdd = (meal: MealType) => {
    setPickerMeal(meal);
    setPickerOpen(true);
  };

  const handleStartEdit = (entry: FoodLogEntry) => {
    setEditingEntry(entry);
    setEditAmount(String(entry.amount));
    setEditUnit(entry.unit);
    setEditMealType(entry.mealType);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    const val = Number(editAmount);
    if (!Number.isFinite(val) || val <= 0 || val > 5000) {
      showToast('請輸入大於 0 的合理數量', 'error');
      return;
    }
    updateFoodLog(editingEntry.id, {
      mealType: editMealType,
      amount: val,
      unit: editUnit,
    });
    setEditingEntry(null);
  };

  const handlePhotoUpload = async (mealType: MealType, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const photoId = `photo_${mode}_${selectedDate}_${mealType}_${Date.now()}`;
      await saveMealPhoto(photoId, compressed, mode);
      setMealPhotoId(selectedDate, mealType, photoId);
      setPhotoUrls((prev) => ({ ...prev, [`${selectedDate}_${mealType}`]: compressed }));
      showToast('食物照片已儲存至本機（IndexedDB）');
    } catch {
      showToast('照片處理失敗，請選擇 JPG 或 PNG 圖片', 'error');
    }
  };

  const handleRemovePhoto = (mealType: MealType) => {
    const key = `${selectedDate}_${mealType}`;
    setMealPhotoId(selectedDate, mealType, undefined);
    setPhotoUrls((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
    showToast('已移除此餐照片', 'info');
  };

  const handleCopyMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const count = copyMealFromDate(copySourceDate, copySourceMeal, selectedDate, copyTargetMeal);
    if (count > 0) setCopyModalOpen(false);
  };

  // Smart recommendations enriched with totals & allergen safety check
  const smartCombos = useMemo(() => {
    const userAllergens = dataset.profile.allergens;
    return MEAL_COMBO_RECOMMENDATIONS.filter((combo) => {
      if (comboFilter !== '全部' && combo.category !== comboFilter) return false;
      if (dataset.profile.dietaryPreference === 'vegetarian' && comboFilter === '全部') {
        const items = combo.foodIds
          .map((id) => allFoods.find((f) => f.id === id))
          .filter(Boolean);
        if (!items.every((f) => f?.tags.includes('vegetarian'))) return false;
      }
      return true;
    }).map((combo) => {
      const items = combo.foodIds
        .map((id) => allFoods.find((f) => f.id === id))
        .filter((f): f is NonNullable<typeof f> => Boolean(f));

      const totals = items.reduce(
        (acc, f) => ({
          calories: acc.calories + f.calories,
          protein: Math.round((acc.protein + f.protein) * 10) / 10,
          carbs: Math.round((acc.carbs + f.carbs) * 10) / 10,
          fat: Math.round((acc.fat + f.fat) * 10) / 10,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );

      const matchedAllergens = Array.from(
        new Set(items.flatMap((f) => f.allergens).filter((a) => userAllergens.includes(a)))
      );
      const hasIncompleteAllergenInfo = items.some((f) => !f.allergenNoteComplete);
      const fitsRemaining = remainingCalories <= 0 ? false : totals.calories <= remainingCalories + 120;

      return {
        ...combo,
        items,
        totals,
        matchedAllergens,
        hasIncompleteAllergenInfo,
        fitsRemaining,
      };
    });
  }, [allFoods, comboFilter, dataset.profile.allergens, dataset.profile.dietaryPreference, remainingCalories]);

  const handleAddComboToDiary = (foodIds: string[], title: string) => {
    let added = 0;
    for (const fid of foodIds) {
      const food = allFoods.find((f) => f.id === fid);
      if (food) {
        addFoodLog({
          date: selectedDate,
          mealType: comboTargetMeal,
          food,
          amount: 1,
          unit: 'default',
        });
        added += 1;
      }
    }
    if (added > 0) {
      const mealName = MEAL_TABS.find((t) => t.id === comboTargetMeal)?.label ?? '';
      showToast(`已將「${title}」（${added} 項）加入今日${mealName}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Controls */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {formatDisplayDate(selectedDate)} · 已攝取 {summary.calories} / {dataset.targets.calories} kcal
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            每日飲食紀錄與餐盤管理
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysISO(selectedDate, -1))}
              aria-label="前一天"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center px-2">
              <Calendar className="w-3.5 h-3.5 text-[var(--text-muted)] mr-1.5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-num font-medium text-[var(--text-primary)] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate(addDaysISO(selectedDate, 1))}
              aria-label="後一天"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCopySourceDate(addDaysISO(selectedDate, -1));
              setCopyModalOpen(true);
            }}
            className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] flex items-center gap-1.5 whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>複製過去飲食</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenAdd('lunch')}
            className="min-h-[40px] px-4 rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>新增食物</span>
          </button>
        </div>
      </section>

      {/* Daily Summary Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: '總熱量', val: `${summary.calories}`, unit: 'kcal' },
          { label: '蛋白質', val: `${summary.protein}`, unit: 'g' },
          { label: '碳水化合物', val: `${summary.carbs}`, unit: 'g' },
          { label: '脂肪', val: `${summary.fat}`, unit: 'g' },
          { label: '膳食纖維', val: `${summary.fiber}`, unit: 'g' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3"
          >
            <div className="text-[11px] text-[var(--text-muted)]">{stat.label}</div>
            <div className="text-lg font-bold font-num text-[var(--text-primary)] mt-0.5">
              {stat.val} <span className="text-xs font-normal text-[var(--text-muted)]">{stat.unit}</span>
            </div>
          </div>
        ))}
      </section>

      {/* 4 Meal Sections */}
      <section className="space-y-4">
        {MEAL_TABS.map((meal) => {
          const items = dayLogs.filter((l) => l.mealType === meal.id);
          const mealCalories = items.reduce((s, i) => s + i.calories, 0);
          const mealProtein = Math.round(items.reduce((s, i) => s + i.protein, 0) * 10) / 10;
          const noteKey = `${selectedDate}_${meal.id}`;
          const photoUrl = photoUrls[noteKey];

          return (
            <div
              key={meal.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:p-5"
            >
              {/* Meal Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    {meal.label}
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] font-num mt-0.5">
                    {items.length} 項食物 · {mealCalories} kcal · 蛋白質 {mealProtein} g
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label className="min-h-[38px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{photoUrl ? '更換照片' : '上傳照片'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(meal.id, e.target.files?.[0])}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleOpenAdd(meal.id)}
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>加入食物</span>
                  </button>
                </div>
              </div>

              {/* Food Rows */}
              {items.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] py-4">
                  尚無{meal.label}紀錄，點擊右上角「加入食物」即可新增。
                </p>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)]">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FoodCategoryVisual category={item.category} size="sm" />
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[var(--text-primary)]">
                            {item.foodName}
                          </div>
                          <div className="text-xs text-[var(--text-muted)] mt-0.5">
                            {item.amount} {item.unitLabel}（約 {item.gramsTotal} g）· 蛋白質 {item.protein}g · 碳水 {item.carbs}g · 脂肪 {item.fat}g
                            {item.sodium !== null ? ` · 鈉 ${item.sodium}mg` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="text-sm font-bold font-num text-[var(--text-primary)]">
                          {item.calories} kcal
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(item)}
                            aria-label={`編輯 ${item.foodName}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFoodLog(item.id)}
                            aria-label={`刪除 ${item.foodName}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Meal Photo & Note Row */}
              <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
                {photoUrl && (
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="relative rounded-xl overflow-hidden border border-[var(--border-hairline)] aspect-video bg-[var(--bg-canvas)]">
                      <img
                        src={photoUrl}
                        alt={`${meal.label}餐點紀錄照片`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(meal.id)}
                        aria-label="刪除餐點照片"
                        className="absolute top-2 right-2 w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      照片僅存於本機 IndexedDB 作視覺紀錄，未進行影像熱量辨識，請手動核對食物份量。
                    </p>
                  </div>
                )}

                <div className={photoUrl ? 'lg:col-span-8' : 'lg:col-span-12'}>
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                    <input
                      type="text"
                      value={noteDrafts[noteKey] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [noteKey]: e.target.value }))
                      }
                      placeholder={`新增${meal.label}備註（例如：飽足感、餐後血糖或外食減油減鹽狀況）`}
                      className="flex-1 min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
                    />
                    <button
                      type="button"
                      onClick={() => updateMealNote(selectedDate, meal.id, noteDrafts[noteKey] ?? '')}
                      className="min-h-[38px] px-3 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
                    >
                      儲存備註
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Smart Meal Recommendations Section */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9]" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                智慧飲食建議（依剩餘熱量與飲食偏好）
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              今日剩餘參考熱量：{remainingCalories > 0 ? `${remainingCalories} kcal` : '已達今日目標參考'}
              {dataset.profile.allergens.length > 0 &&
                ` · 已設定過敏原標記：${dataset.profile.allergens.join('、')}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-muted)] whitespace-nowrap">加入至：</span>
            <select
              value={comboTargetMeal}
              onChange={(e) => setComboTargetMeal(e.target.value as MealType)}
              className="min-h-[36px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-primary)]"
            >
              {MEAL_TABS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-4">
          {COMBO_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setComboFilter(cat)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                comboFilter === cat
                  ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {smartCombos.map((combo) => {
            const comboImgMap: Record<string, string> = {
              '高蛋白餐點': FOOD_PHOTOS.protein,
              '超商健康餐點組合': FOOD_PHOTOS.snacks,
              '大學生平價餐點': FOOD_PHOTOS.bento,
              '均衡飲食餐點': FOOD_PHOTOS.heroPlate,
              '外食族餐點選擇': FOOD_PHOTOS.taiwanBento,
              '蔬食選項': FOOD_PHOTOS.produce,
            };
            const coverSrc = comboImgMap[combo.category] ?? FOOD_PHOTOS.heroPlate;
            return (
            <div
              key={combo.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[16/9] bg-[var(--bg-subtle)] relative overflow-hidden">
                  <img
                    src={coverSrc}
                    alt={combo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {combo.category}
                        {combo.estimatedCostNTD ? ` · ${combo.estimatedCostNTD}` : ''}
                        {combo.fitsRemaining ? ' · 符合今日剩餘熱量' : ''}
                      </div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {combo.title}
                      </h3>
                    </div>
                    <span className="text-sm font-bold font-num text-[#4E765A] dark:text-[#9FC2A9] shrink-0">
                      {combo.totals.calories} kcal
                    </span>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                    {combo.description}
                  </p>

                  <div className="mt-2.5 text-xs font-num text-[var(--text-muted)]">
                    蛋白質 {combo.totals.protein}g · 碳水 {combo.totals.carbs}g · 脂肪 {combo.totals.fat}g
                  </div>

                  {combo.matchedAllergens.length > 0 && (
                    <div className="mt-2 flex items-start gap-1.5 text-[11px] text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        注意：此組合含您設定的過敏原（{combo.matchedAllergens.join('、')}），請勿直接食用或更換品項。
                      </span>
                    </div>
                  )}

                  {combo.matchedAllergens.length === 0 && combo.hasIncompleteAllergenInfo && (
                    <div className="mt-2 flex items-start gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#D99B66]" />
                      <span>
                        外食調味與交叉接觸過敏原資訊可能不完整，購買前請自行向店家確認成分，本系統不保證絕對安全。
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 pb-4">
                <button
                  type="button"
                  onClick={() => handleAddComboToDiary(combo.foodIds, combo.title)}
                  className="w-full min-h-[40px] rounded-xl border border-[#82A88D] bg-[#82A88D]/12 hover:bg-[#82A88D] text-[#4E765A] dark:text-[#9FC2A9] hover:text-white text-xs font-medium transition-colors"
                >
                  一鍵加入{MEAL_TABS.find((t) => t.id === comboTargetMeal)?.label}紀錄
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* Edit Food Entry Modal */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                編輯：{editingEntry.foodName}
              </h3>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  餐別
                </label>
                <select
                  value={editMealType}
                  onChange={(e) => setEditMealType(e.target.value as MealType)}
                  className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  {MEAL_TABS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    數量
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    單位
                  </label>
                  <select
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value as FoodUnit)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  >
                    <option value="default">預設份量</option>
                    <option value="serving">份</option>
                    <option value="g">公克 (g)</option>
                    <option value="ml">毫升 (mL)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingEntry(null)}
                  className="flex-1 min-h-[42px] rounded-xl border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)]"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium"
                >
                  儲存修改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Copy Past Meal Modal */}
      {copyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">複製過去飲食紀錄</h3>
              <button
                type="button"
                onClick={() => setCopyModalOpen(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCopyMeal} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  來源日期
                </label>
                <input
                  type="date"
                  value={copySourceDate}
                  onChange={(e) => setCopySourceDate(e.target.value)}
                  className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    來源餐別
                  </label>
                  <select
                    value={copySourceMeal}
                    onChange={(e) => setCopySourceMeal(e.target.value as MealType)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  >
                    {MEAL_TABS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    複製到今日餐別
                  </label>
                  <select
                    value={copyTargetMeal}
                    onChange={(e) => setCopyTargetMeal(e.target.value as MealType)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  >
                    {MEAL_TABS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium"
              >
                複製到 {selectedDate}
              </button>
            </form>
          </div>
        </div>
      )}

      <FoodPickerModal
        open={pickerOpen}
        initialMeal={pickerMeal}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
};
