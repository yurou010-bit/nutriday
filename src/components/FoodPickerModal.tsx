import React, { useMemo, useState } from 'react';
import { Heart, Plus, Search, X, Check, Info } from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import { FoodCategory, FoodItem, FoodUnit, MealType } from '../types/nutrition';
import { calculateFoodPortionNutrients } from '../utils/nutritionMath';
import { FoodCategoryVisual } from './FoodVisual';

interface FoodPickerModalProps {
  open: boolean;
  initialMeal: MealType;
  onClose: () => void;
}

const CATEGORIES: Array<'全部' | '我的收藏' | '自訂食物' | FoodCategory> = [
  '全部',
  '我的收藏',
  '自訂食物',
  '主食穀物',
  '豆魚蛋肉',
  '蔬菜類',
  '水果類',
  '乳品類',
  '油脂堅果',
  '外食便當麵食',
  '飲品與點心',
];

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: '早餐',
  lunch: '午餐',
  dinner: '晚餐',
  snack: '點心',
};

export const FoodPickerModal: React.FC<FoodPickerModalProps> = ({
  open,
  initialMeal,
  onClose,
}) => {
  const {
    allFoods,
    dataset,
    selectedDate,
    addFoodLog,
    addCustomFood,
    toggleFavoriteFood,
    showToast,
  } = useNutri();

  const [mealType, setMealType] = useState<MealType>(initialMeal);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'全部' | '我的收藏' | '自訂食物' | FoodCategory>('全部');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [unit, setUnit] = useState<FoodUnit>('default');
  const [amount, setAmount] = useState('1');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom food form fields
  const [customName, setCustomName] = useState('');
  const [customCat, setCustomCat] = useState<FoodCategory>('外食便當麵食');
  const [customServingLabel, setCustomServingLabel] = useState('1 份');
  const [customGrams, setCustomGrams] = useState('150');
  const [customCal, setCustomCal] = useState('');
  const [customPro, setCustomPro] = useState('');
  const [customCarb, setCustomCarb] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customFiber, setCustomFiber] = useState('');
  const [customSugar, setCustomSugar] = useState('');
  const [customSodium, setCustomSodium] = useState('');

  React.useEffect(() => {
    setMealType(initialMeal);
  }, [initialMeal, open]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allFoods.filter((f) => {
      if (category === '我的收藏' && !dataset.favoriteFoodIds.includes(f.id)) return false;
      if (category === '自訂食物' && !f.isCustom) return false;
      if (
        category !== '全部' &&
        category !== '我的收藏' &&
        category !== '自訂食物' &&
        f.category !== category
      ) {
        return false;
      }
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q);
    });
  }, [allFoods, category, dataset.favoriteFoodIds, search]);

  if (!open) return null;

  const previewCalc = selectedFood
    ? calculateFoodPortionNutrients(selectedFood, Math.max(0.1, Number(amount) || 1), unit)
    : null;

  const handleSelectFood = (food: FoodItem) => {
    setSelectedFood(food);
    setUnit('default');
    setAmount('1');
    setShowCustomForm(false);
  };

  const handleUnitChange = (nextUnit: FoodUnit) => {
    if (!selectedFood) return;
    setUnit(nextUnit);
    if (nextUnit === 'g' || nextUnit === 'ml') {
      setAmount(String(selectedFood.servingGrams));
    } else {
      setAmount('1');
    }
  };

  const handleConfirmAdd = () => {
    if (!selectedFood) return;
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0 || numAmt > 5000) {
      showToast('請輸入大於 0 的合理份量數值', 'error');
      return;
    }
    addFoodLog({
      date: selectedDate,
      mealType,
      food: selectedFood,
      amount: numAmt,
      unit,
    });
    setSelectedFood(null);
    onClose();
  };

  const handleCreateCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    const cal = Number(customCal);
    const pro = Number(customPro) || 0;
    const carb = Number(customCarb) || 0;
    const fat = Number(customFat) || 0;
    const grams = Number(customGrams) || 100;

    if (!customName.trim()) {
      showToast('請輸入食物名稱', 'error');
      return;
    }
    if (!Number.isFinite(cal) || cal < 0 || cal > 5000) {
      showToast('請輸入合理的熱量數值（0–5000 kcal）', 'error');
      return;
    }

    const sixGroupsMap: Record<FoodCategory, Partial<FoodItem['sixGroups']>> = {
      主食穀物: { grains: 1 },
      豆魚蛋肉: { protein: 1.5 },
      蔬菜類: { vegetables: 1 },
      水果類: { fruits: 1 },
      乳品類: { dairy: 1 },
      油脂堅果: { fats: 1 },
      外食便當麵食: { grains: 1, protein: 1.5, vegetables: 0.5 },
      飲品與點心: {},
    };

    const newFood: FoodItem = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      category: customCat,
      servingLabel: customServingLabel.trim() || '1 份',
      servingGrams: grams,
      calories: Math.round(cal),
      protein: Math.round(pro * 10) / 10,
      carbs: Math.round(carb * 10) / 10,
      fat: Math.round(fat * 10) / 10,
      fiber: customFiber.trim() === '' ? null : Number(customFiber),
      sugar: customSugar.trim() === '' ? null : Number(customSugar),
      sodium: customSodium.trim() === '' ? null : Number(customSodium),
      dataSource: 'USER_CUSTOM',
      sourceNote: '使用者自行建立之自訂食物資料',
      sixGroups: {
        grains: 0,
        protein: 0,
        vegetables: 0,
        fruits: 0,
        dairy: 0,
        fats: 0,
        ...sixGroupsMap[customCat],
      },
      tags: [],
      allergens: [],
      allergenNoteComplete: false,
      isCustom: true,
    };

    addCustomFood(newFood);
    setSelectedFood(newFood);
    setUnit('default');
    setAmount('1');
    setShowCustomForm(false);
    setCustomName('');
    setCustomCal('');
    setCustomPro('');
    setCustomCarb('');
    setCustomFat('');
    setCustomFiber('');
    setCustomSugar('');
    setCustomSodium('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">新增飲食紀錄</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              紀錄日期：{selectedDate} · 內建 {allFoods.length} 項食物資料
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowCustomForm((v) => !v);
                setSelectedFood(null);
              }}
              className="min-h-[38px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
            >
              {showCustomForm ? '返回搜尋' : '+ 自訂食物'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉視窗"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Meal Type Selector */}
        <div className="px-4 sm:px-5 pt-3 pb-2 flex items-center gap-1.5 overflow-x-auto">
          {(['breakfast', 'lunch', 'dinner', 'snack'] as MealType[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMealType(m)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mealType === m
                  ? 'bg-[#82A88D] text-white'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {MEAL_LABELS[m]}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {showCustomForm ? (
            <form onSubmit={handleCreateCustomFood} className="space-y-3.5">
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                建立自訂食物（將儲存至本機資料庫）
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    食物名稱 *
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="例如：學校自助餐滷排骨"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    分類
                  </label>
                  <select
                    value={customCat}
                    onChange={(e) => setCustomCat(e.target.value as FoodCategory)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  >
                    {(CATEGORIES.filter(
                      (c) => c !== '全部' && c !== '我的收藏' && c !== '自訂食物'
                    ) as FoodCategory[]).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    參考份量單位
                  </label>
                  <input
                    type="text"
                    value={customServingLabel}
                    onChange={(e) => setCustomServingLabel(e.target.value)}
                    placeholder="1 份 / 1 碗"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    參考重量 (g/mL)
                  </label>
                  <input
                    type="number"
                    value={customGrams}
                    onChange={(e) => setCustomGrams(e.target.value)}
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    熱量 (kcal) *
                  </label>
                  <input
                    type="number"
                    required
                    value={customCal}
                    onChange={(e) => setCustomCal(e.target.value)}
                    placeholder="必填"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    蛋白質 (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={customPro}
                    onChange={(e) => setCustomPro(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    碳水化合物 (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={customCarb}
                    onChange={(e) => setCustomCarb(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    脂肪 (g)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={customFat}
                    onChange={(e) => setCustomFat(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    膳食纖維 (g 選填)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={customFiber}
                    onChange={(e) => setCustomFiber(e.target.value)}
                    placeholder="未知留空"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    糖 (g 選填)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={customSugar}
                    onChange={(e) => setCustomSugar(e.target.value)}
                    placeholder="未知留空"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    鈉 (mg 選填)
                  </label>
                  <input
                    type="number"
                    value={customSodium}
                    onChange={(e) => setCustomSodium(e.target.value)}
                    placeholder="未知留空"
                    className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-num"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-sm font-medium transition-colors"
              >
                建立並選擇此食物
              </button>
            </form>
          ) : selectedFood ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <FoodCategoryVisual category={selectedFood.category} size="md" />
                  <div>
                    <button
                      type="button"
                      onClick={() => setSelectedFood(null)}
                      className="text-xs text-[#5F876B] dark:text-[#9FC2A9] hover:underline mb-1"
                    >
                      ← 返回食物清單
                    </button>
                    <h4 className="text-lg font-bold text-[var(--text-primary)]">{selectedFood.name}</h4>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {selectedFood.category} · 參考基準：{selectedFood.servingLabel}（約 {selectedFood.servingGrams}
                      {selectedFood.isLiquid ? 'mL' : 'g'}）
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavoriteFood(selectedFood.id)}
                  aria-label="收藏食物"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-[var(--border-hairline)] hover:bg-[var(--bg-subtle)]"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      dataset.favoriteFoodIds.includes(selectedFood.id)
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-[var(--text-muted)]'
                    }`}
                  />
                </button>
              </div>

              {/* Quantity & Unit Controls */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      輸入數量
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-base font-semibold font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      選擇單位
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => handleUnitChange(e.target.value as FoodUnit)}
                      className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
                    >
                      <option value="default">
                        {selectedFood.servingLabel.replace(/^[\d.]+\s*/, '') || '份'}（預設基準）
                      </option>
                      <option value="serving">份</option>
                      <option value="g">公克 (g)</option>
                      <option value="ml">毫升 (mL)</option>
                    </select>
                  </div>
                </div>

                {/* Quick portion multipliers when default/serving */}
                {(unit === 'default' || unit === 'serving') && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--text-muted)]">快速份量：</span>
                    {['0.5', '1', '1.5', '2'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(preset)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-num border transition-colors ${
                          amount === preset
                            ? 'border-[#82A88D] bg-[#82A88D]/15 text-[#4E765A] dark:text-[#9FC2A9]'
                            : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                        }`}
                      >
                        ×{preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Calculated Preview */}
              {previewCalc && (
                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-xs font-medium text-[var(--text-secondary)]">
                      換算營養素（約 {previewCalc.gramsTotal} {selectedFood.isLiquid ? 'mL' : 'g'}）
                    </span>
                    <span className="text-xl font-bold font-num text-[#4E765A] dark:text-[#9FC2A9]">
                      {previewCalc.calories} kcal
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">蛋白質</div>
                      <div className="text-sm font-semibold font-num">{previewCalc.protein}g</div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">碳水</div>
                      <div className="text-sm font-semibold font-num">{previewCalc.carbs}g</div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">脂肪</div>
                      <div className="text-sm font-semibold font-num">{previewCalc.fat}g</div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">纖維</div>
                      <div className="text-sm font-semibold font-num">
                        {previewCalc.fiber !== null ? `${previewCalc.fiber}g` : '未提供'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">糖</div>
                      <div className="text-sm font-semibold font-num">
                        {previewCalc.sugar !== null ? `${previewCalc.sugar}g` : '未提供'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-hairline)]">
                      <div className="text-[11px] text-[var(--text-muted)]">鈉</div>
                      <div className="text-sm font-semibold font-num">
                        {previewCalc.sodium !== null ? `${previewCalc.sodium}mg` : '未提供'}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-start gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>資料來源：{selectedFood.sourceNote}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleConfirmAdd}
                className="w-full min-h-[46px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>加入{MEAL_LABELS[mealType]}紀錄</span>
              </button>
            </div>
          ) : (
            <>
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜尋食物名稱（例如：雞胸肉、地瓜、珍珠奶茶、便當...）"
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
                />
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      category === cat
                        ? 'bg-[var(--text-primary)] text-[var(--bg-surface)]'
                        : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Food List */}
              {filteredFoods.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-[var(--text-muted)] mb-3">找不到符合條件的食物</p>
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(true)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#82A88D] text-white text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>建立自訂食物</span>
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] rounded-xl overflow-hidden bg-[var(--bg-canvas)]">
                  {filteredFoods.map((food) => {
                    const isFav = dataset.favoriteFoodIds.includes(food.id);
                    return (
                      <div
                        key={food.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectFood(food)}
                          className="flex-1 text-left min-w-0 py-0.5 flex items-center gap-3"
                        >
                          <FoodCategoryVisual category={food.category} size="sm" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                              {food.name}
                            </div>
                            <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                              {food.category} · {food.servingLabel}（{food.servingGrams}
                              {food.isLiquid ? 'mL' : 'g'}）· P {food.protein}g / C {food.carbs}g / F {food.fat}g
                            </div>
                          </div>
                        </button>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-sm font-semibold font-num text-[var(--text-primary)]">
                            {food.calories} kcal
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavoriteFood(food.id)}
                            aria-label="切換收藏"
                            className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-subtle)]"
                          >
                            <Heart
                              className={`w-4 h-4 ${
                                isFav ? 'fill-rose-500 text-rose-500' : 'text-[var(--text-muted)]'
                              }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectFood(food)}
                            aria-label={`選擇 ${food.name}`}
                            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg bg-[#82A88D]/15 text-[#4E765A] dark:text-[#9FC2A9] hover:bg-[#82A88D] hover:text-white transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
