import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Info,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import {
  generateDailyInsights,
  getSixGroupTargetsByCalories,
  summarizeFoodLogs,
} from '../utils/nutritionMath';
import { addDaysISO, formatDisplayDate, getTimeGreeting, getTodayISO } from '../utils/storage';
import { AnimatedNumber } from '../components/AnimatedNumber';
import { FoodPickerModal } from '../components/FoodPickerModal';
import { WaterModal } from '../components/WaterModal';
import { FOOD_PHOTOS, FoodCategoryVisual, SixGroupVisual } from '../components/FoodVisual';
import { MealType, SixGroupServings } from '../types/nutrition';

const MEAL_CONFIG: Array<{ type: MealType; label: string; hint: string }> = [
  { type: 'breakfast', label: '早餐', hint: '開啟一天代謝與專注力' },
  { type: 'lunch', label: '午餐', hint: '均衡搭配主食、蛋白質與蔬菜' },
  { type: 'dinner', label: '晚餐', hint: '適量清淡，補足全日蔬菜份數' },
  { type: 'snack', label: '點心', hint: '水果、乳品或無調味堅果' },
];

const SIX_GROUP_META: Array<{
  key: keyof SixGroupServings;
  label: string;
  unit: string;
  barColor: string;
}> = [
  { key: 'grains', label: '全穀雜糧類', unit: '碗', barColor: '#D99B66' },
  { key: 'protein', label: '豆魚蛋肉類', unit: '份', barColor: '#82A88D' },
  { key: 'vegetables', label: '蔬菜類', unit: '份', barColor: '#5F876B' },
  { key: 'fruits', label: '水果類', unit: '份', barColor: '#E08E79' },
  { key: 'dairy', label: '乳品類', unit: '杯', barColor: '#6FA3C7' },
  { key: 'fats', label: '油脂堅果類', unit: '份', barColor: '#9B8EC4' },
];

export const DashboardPage: React.FC = () => {
  const {
    dataset,
    selectedDate,
    setSelectedDate,
    setActivePage,
    addWaterLog,
    mode,
    switchMode,
  } = useNutri();

  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [foodModalMeal, setFoodModalMeal] = useState<MealType>('breakfast');
  const [waterModalOpen, setWaterModalOpen] = useState(false);

  const dayFoodLogs = useMemo(
    () => dataset.foodLogs.filter((l) => l.date === selectedDate),
    [dataset.foodLogs, selectedDate]
  );

  const dayWaterLogs = useMemo(
    () => dataset.waterLogs.filter((w) => w.date === selectedDate),
    [dataset.waterLogs, selectedDate]
  );

  const summary = useMemo(() => summarizeFoodLogs(dayFoodLogs), [dayFoodLogs]);
  const waterTotalMl = useMemo(
    () => dayWaterLogs.reduce((sum, w) => sum + w.amountMl, 0),
    [dayWaterLogs]
  );

  const { targets, profile } = dataset;
  const remainingCalories = targets.calories - summary.calories;
  const caloriePct = Math.min(100, Math.round((summary.calories / Math.max(1, targets.calories)) * 100));

  const sixGroupTargets = useMemo(
    () => getSixGroupTargetsByCalories(targets.calories),
    [targets.calories]
  );

  const insights = useMemo(
    () => generateDailyInsights(summary, targets, waterTotalMl),
    [summary, targets, waterTotalMl]
  );

  const openQuickFood = (meal: MealType) => {
    setFoodModalMeal(meal);
    setFoodModalOpen(true);
  };

  // SVG Ring geometry
  const ringRadius = 72;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - caloriePct / 100);

  const todayIso = getTodayISO();

  return (
    <div className="space-y-6">
      {/* Top Greeting & Date Switcher */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {formatDisplayDate(selectedDate)} · 目標：{targets.calories.toLocaleString()} kcal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            {getTimeGreeting()}，{profile.name}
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
            <div className="relative flex items-center px-2">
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

          {selectedDate !== todayIso && (
            <button
              type="button"
              onClick={() => setSelectedDate(todayIso)}
              className="min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
            >
              回到今天
            </button>
          )}

          <button
            type="button"
            onClick={() => openQuickFood('lunch')}
            className="min-h-[42px] px-4 rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>快速記飲食</span>
          </button>
        </div>
      </section>

      {/* First-time empty helper prompt when user hasn't logged anything yet */}
      {mode === 'user' && dataset.foodLogs.length === 0 && (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              準備好記錄今天的第一口營養了嗎？
            </h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              您可以點擊「快速記飲食」搜尋 120+ 種台灣常見食物，或先載入「展示模式」體驗完整 14 天分析圖表。
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openQuickFood('breakfast')}
              className="min-h-[40px] px-3.5 rounded-xl bg-[#82A88D] text-white text-xs font-medium whitespace-nowrap hover:bg-[#6E9479]"
            >
              記錄第一餐
            </button>
            <button
              type="button"
              onClick={() => switchMode('demo', true)}
              className="min-h-[40px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#5F876B] dark:text-[#9FC2A9]" />
              <span>載入展示資料</span>
            </button>
          </div>
        </section>
      )}

      {/* Colorful Balanced Plate Visual Inspiration Banner */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 relative min-h-[160px] bg-[var(--bg-subtle)]">
          <img
            src={FOOD_PHOTOS.heroPlate}
            alt="色彩豐富的臺灣均衡健康餐盤"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-[#4E765A] dark:text-[#9FC2A9]">
              Every bite matters · 我的餐盤均衡色彩提案
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mt-1">
              讓每一餐的盤面充滿天然蔬果與全穀色彩
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
              深綠蔬菜、橙紅茄紅素、紫米雜糧與優質鮭魚蛋豆類，能自然補足多元植化素與膳食纖維。點擊右側快速記錄，或瀏覽為您篩選的智慧餐點組合。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => openQuickFood('lunch')}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>記錄今日餐點</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('diary')}
              className="min-h-[38px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>看智慧餐點推薦</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Primary Hero Grid: Calorie Ring + Macros + Hydration */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Calorie Ring & Macros (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">今日熱量與三大營養素</h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                即時依實際飲食紀錄彙算 · 剩餘熱量為一般參考基準
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('analytics')}
              className="text-xs font-medium text-[#4E765A] dark:text-[#9FC2A9] hover:underline flex items-center gap-1 whitespace-nowrap"
            >
              <span>查看詳細趨勢</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            {/* Circular Progress Ring */}
            <div className="sm:col-span-5 flex flex-col items-center justify-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 176 176" aria-hidden="true">
                  <circle
                    cx="88"
                    cy="88"
                    r={ringRadius}
                    fill="none"
                    stroke="var(--bg-subtle)"
                    strokeWidth="14"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r={ringRadius}
                    fill="none"
                    stroke={remainingCalories < -150 ? '#D99B66' : '#82A88D'}
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">已攝取</span>
                  <div className="text-3xl font-bold text-[var(--text-primary)] leading-tight mt-0.5">
                    <AnimatedNumber value={summary.calories} />
                  </div>
                  <span className="text-xs font-num text-[var(--text-muted)]">
                    / {targets.calories.toLocaleString()} kcal
                  </span>
                </div>
              </div>

              <div className="mt-2 text-center">
                {remainingCalories >= 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    剩餘參考熱量{' '}
                    <span className="font-semibold font-num text-[#4E765A] dark:text-[#9FC2A9]">
                      {remainingCalories.toLocaleString()} kcal
                    </span>
                  </p>
                ) : (
                  <p className="text-xs text-[#9C6534] dark:text-[#E2A977]">
                    超出每日參考{' '}
                    <span className="font-semibold font-num">
                      {Math.abs(remainingCalories).toLocaleString()} kcal
                    </span>
                    （可於後續餐次微調平衡）
                  </p>
                )}
              </div>
            </div>

            {/* Macronutrient Progress Bars */}
            <div className="sm:col-span-7 space-y-4">
              {[
                {
                  label: '蛋白質 Protein',
                  value: summary.protein,
                  target: targets.protein,
                  color: '#82A88D',
                  note: '豆魚蛋肉、乳品為主要來源',
                },
                {
                  label: '碳水化合物 Carbs',
                  value: summary.carbs,
                  target: targets.carbs,
                  color: '#D99B66',
                  note: '優先選擇未精製全穀雜糧',
                },
                {
                  label: '脂肪 Fat',
                  value: summary.fat,
                  target: targets.fat,
                  color: '#9B8EC4',
                  note: '適量攝取堅果與植物油',
                },
              ].map((macro) => {
                const pct = Math.min(100, Math.round((macro.value / Math.max(1, macro.target)) * 100));
                return (
                  <div key={macro.label} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--text-primary)]">
                        {macro.label}
                      </span>
                      <span className="text-xs font-num text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">{macro.value}</strong> / {macro.target} g ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: macro.color }}
                      />
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)]">{macro.note}</p>
                  </div>
                );
              })}

              <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  膳食纖維：<strong className="font-num text-[var(--text-primary)]">{summary.fiber}</strong> / {targets.fiber} g
                </span>
                <span>
                  糖：<strong className="font-num text-[var(--text-primary)]">{summary.sugar}</strong> g · 鈉：
                  <strong className="font-num text-[var(--text-primary)]">{summary.sodium}</strong> mg
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hydration Card (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-[#6FA3C7]" />
                <h2 className="text-base font-bold text-[var(--text-primary)]">今日飲水紀錄</h2>
              </div>
              <button
                type="button"
                onClick={() => setWaterModalOpen(true)}
                className="text-xs font-medium text-[#5A8DB0] dark:text-[#7DB2D6] hover:underline"
              >
                明細與設定
              </button>
            </div>

            <div className="mt-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold text-[var(--text-primary)]">
                  <AnimatedNumber value={waterTotalMl} />
                </span>
                <span className="text-sm text-[var(--text-muted)] font-num">
                  / {targets.waterMl} mL
                </span>
              </div>

              <div className="h-3 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden mt-3">
                <div
                  className="h-full rounded-full bg-[#6FA3C7] transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.round((waterTotalMl / Math.max(500, targets.waterMl)) * 100))}%`,
                  }}
                />
              </div>

              <p className="text-xs text-[var(--text-muted)] mt-2.5 leading-relaxed">
                {waterTotalMl >= targets.waterMl
                  ? '今日飲水量已達目標參考，維持穩定水分補給很棒！'
                  : `尚餘 ${targets.waterMl - waterTotalMl} mL，建議分段少量補充白開水。`}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="grid grid-cols-3 gap-2">
              {[150, 250, 500].map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => addWaterLog(selectedDate, ml)}
                  className="min-h-[42px] rounded-xl border border-[#6FA3C7]/40 bg-[#6FA3C7]/10 hover:bg-[#6FA3C7]/20 text-[#3F7396] dark:text-[#8EC2E6] text-xs font-semibold font-num transition-colors"
                >
                  +{ml} mL
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setWaterModalOpen(true)}
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] transition-colors"
            >
              自訂水量 / 編輯飲水時間
            </button>
          </div>
        </div>
      </section>

      {/* Six Major Food Groups + Personalized Insights */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Six Major Food Groups (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                六大類食物攝取狀況（我的餐盤參考）
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                依您的熱量目標換算每日建議份數
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('library')}
              className="text-xs font-medium text-[#4E765A] dark:text-[#9FC2A9] hover:underline whitespace-nowrap"
            >
              看六大類說明
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
            {SIX_GROUP_META.map((grp) => {
              const actual = summary.sixGroups[grp.key];
              const target = sixGroupTargets[grp.key];
              const pct = Math.min(100, Math.round((actual / Math.max(0.5, target)) * 100));
              return (
                <div
                  key={grp.key}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <SixGroupVisual groupKey={grp.key} />
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{grp.label}</div>
                  </div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-lg font-bold font-num text-[var(--text-primary)]">
                      {actual}
                    </span>
                    <span className="text-xs font-num text-[var(--text-muted)]">
                      / {target} {grp.unit}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden mt-2">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: grp.barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personalized Reminders (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">
              個人化營養提醒
            </h2>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              依據今日已記錄餐點與目標即時分析（非醫療診斷）
            </p>

            <div className="space-y-3">
              {insights.map((ins) => {
                const icon =
                  ins.level === 'positive' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9] shrink-0 mt-0.5" />
                  ) : ins.level === 'gentle_nudge' ? (
                    <AlertCircle className="w-4 h-4 text-[#D99B66] shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-[#6FA3C7] shrink-0 mt-0.5" />
                  );
                return (
                  <div
                    key={ins.id}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 flex items-start gap-2.5"
                  >
                    {icon}
                    <div>
                      <div className="text-xs font-semibold text-[var(--text-primary)]">
                        {ins.title}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                        {ins.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActivePage('diary')}
            className="mt-4 w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-primary)] flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>查看智慧餐點推薦</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Today's 4 Meals Overview */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">今日四餐飲食紀錄</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              點擊各餐次「新增」立即記錄，或前往「飲食紀錄」進行詳細編輯與備註
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('diary')}
            className="text-xs font-medium text-[#4E765A] dark:text-[#9FC2A9] hover:underline whitespace-nowrap"
          >
            管理完整紀錄
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MEAL_CONFIG.map((meal) => {
            const items = dayFoodLogs.filter((l) => l.mealType === meal.type);
            const mealCals = items.reduce((s, i) => s + i.calories, 0);
            return (
              <div
                key={meal.type}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                    <div className="flex items-center gap-2">
                      <Utensils className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9]" />
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {meal.label}
                      </span>
                      <span className="text-xs font-num text-[var(--text-muted)]">
                        · {mealCals} kcal
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQuickFood(meal.type)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-[#82A88D]/15 hover:bg-[#82A88D] text-[#4E765A] dark:text-[#9FC2A9] hover:text-white text-xs font-medium flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>新增</span>
                    </button>
                  </div>

                  {items.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] py-4">
                      尚未記錄{meal.label} · {meal.hint}
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--border-hairline)] mt-1">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="py-2 flex items-center justify-between gap-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FoodCategoryVisual category={item.category} size="sm" />
                            <div className="min-w-0">
                              <div className="font-medium text-[var(--text-primary)] truncate">
                                {item.foodName}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)]">
                                {item.amount} {item.unitLabel} · P {item.protein}g / C {item.carbs}g / F {item.fat}g
                              </div>
                            </div>
                          </div>
                          <span className="font-num font-semibold text-[var(--text-primary)] shrink-0">
                            {item.calories} kcal
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <FoodPickerModal
        open={foodModalOpen}
        initialMeal={foodModalMeal}
        onClose={() => setFoodModalOpen(false)}
      />
      <WaterModal open={waterModalOpen} onClose={() => setWaterModalOpen(false)} />
    </div>
  );
};
