import React, { useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line, Radar } from 'react-chartjs-2';
import { AlertCircle, BarChart3, CheckCircle2, Info } from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import {
  getSixGroupTargetsByCalories,
  summarizeFoodLogs,
} from '../utils/nutritionMath';
import { addDaysISO, formatShortDate, getTodayISO } from '../utils/storage';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler
);

type RangePreset = '7d' | '30d' | 'custom';

export const AnalyticsPage: React.FC = () => {
  const { dataset, theme, setActivePage, switchMode, mode } = useNutri();
  const today = getTodayISO();

  const [rangePreset, setRangePreset] = useState<RangePreset>('7d');
  const [customStart, setCustomStart] = useState(() => addDaysISO(today, -6));
  const [customEnd, setCustomEnd] = useState(today);

  const dateList = useMemo(() => {
    const start =
      rangePreset === '7d'
        ? addDaysISO(today, -6)
        : rangePreset === '30d'
        ? addDaysISO(today, -29)
        : customStart;
    const end = rangePreset === 'custom' ? customEnd : today;
    const list: string[] = [];
    let cursor = start <= end ? start : end;
    const limitEnd = start <= end ? end : start;
    let guard = 0;
    while (cursor <= limitEnd && guard < 90) {
      list.push(cursor);
      cursor = addDaysISO(cursor, 1);
      guard += 1;
    }
    return list;
  }, [customEnd, customStart, rangePreset, today]);

  const dailySeries = useMemo(() => {
    return dateList.map((d) => {
      const logs = dataset.foodLogs.filter((l) => l.date === d);
      const summary = summarizeFoodLogs(logs);
      const waterMl = dataset.waterLogs
        .filter((w) => w.date === d)
        .reduce((s, w) => s + w.amountMl, 0);
      return {
        date: d,
        shortDate: formatShortDate(d),
        summary,
        waterMl,
      };
    });
  }, [dataset.foodLogs, dataset.waterLogs, dateList]);

  const loggedDays = useMemo(
    () => dailySeries.filter((d) => d.summary.totalEntries > 0),
    [dailySeries]
  );

  const averages = useMemo(() => {
    const count = Math.max(1, loggedDays.length);
    const total = loggedDays.reduce(
      (acc, d) => ({
        calories: acc.calories + d.summary.calories,
        protein: acc.protein + d.summary.protein,
        carbs: acc.carbs + d.summary.carbs,
        fat: acc.fat + d.summary.fat,
        fiber: acc.fiber + d.summary.fiber,
        sugar: acc.sugar + d.summary.sugar,
        sodium: acc.sodium + d.summary.sodium,
        waterMl: acc.waterMl + d.waterMl,
        grains: acc.grains + d.summary.sixGroups.grains,
        proteinGrp: acc.proteinGrp + d.summary.sixGroups.protein,
        vegetables: acc.vegetables + d.summary.sixGroups.vegetables,
        fruits: acc.fruits + d.summary.sixGroups.fruits,
        dairy: acc.dairy + d.summary.sixGroups.dairy,
        fats: acc.fats + d.summary.sixGroups.fats,
      }),
      {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
        sodium: 0,
        waterMl: 0,
        grains: 0,
        proteinGrp: 0,
        vegetables: 0,
        fruits: 0,
        dairy: 0,
        fats: 0,
      }
    );

    const waterDays = dailySeries.filter((d) => d.waterMl > 0);
    const avgWater =
      waterDays.length > 0
        ? Math.round(waterDays.reduce((s, d) => s + d.waterMl, 0) / waterDays.length)
        : 0;

    return {
      loggedDaysCount: loggedDays.length,
      calories: loggedDays.length ? Math.round(total.calories / count) : 0,
      protein: loggedDays.length ? Math.round((total.protein / count) * 10) / 10 : 0,
      carbs: loggedDays.length ? Math.round((total.carbs / count) * 10) / 10 : 0,
      fat: loggedDays.length ? Math.round((total.fat / count) * 10) / 10 : 0,
      fiber: loggedDays.length ? Math.round((total.fiber / count) * 10) / 10 : 0,
      sugar: loggedDays.length ? Math.round((total.sugar / count) * 10) / 10 : 0,
      sodium: loggedDays.length ? Math.round(total.sodium / count) : 0,
      waterMl: avgWater,
      sixGroups: {
        grains: loggedDays.length ? Number((total.grains / count).toFixed(1)) : 0,
        protein: loggedDays.length ? Number((total.proteinGrp / count).toFixed(1)) : 0,
        vegetables: loggedDays.length ? Number((total.vegetables / count).toFixed(1)) : 0,
        fruits: loggedDays.length ? Number((total.fruits / count).toFixed(1)) : 0,
        dairy: loggedDays.length ? Number((total.dairy / count).toFixed(1)) : 0,
        fats: loggedDays.length ? Number((total.fats / count).toFixed(1)) : 0,
      },
    };
  }, [dailySeries, loggedDays]);

  const missingMicroInfoCount = useMemo(() => {
    const start = dateList[0];
    const end = dateList[dateList.length - 1];
    const logs = dataset.foodLogs.filter((l) => l.date >= start && l.date <= end);
    return logs.filter((l) => l.sugar === null || l.sodium === null || l.fiber === null).length;
  }, [dataset.foodLogs, dateList]);

  const weightPoints = useMemo(() => {
    const start = dateList[0];
    const end = dateList[dateList.length - 1];
    return dataset.weightLogs
      .filter((w) => w.date >= start && w.date <= end)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [dataset.weightLogs, dateList]);

  // Chart theme tokens
  const gridColor = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(34,48,38,0.08)';
  const tickColor = theme === 'dark' ? '#9EB0A3' : '#58695D';

  const baseChartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: tickColor,
            boxWidth: 12,
            font: { size: 12 },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: tickColor, font: { size: 11 } },
        },
        y: {
          grid: { color: gridColor },
          ticks: { color: tickColor, font: { size: 11 } },
          beginAtZero: true,
        },
      },
    }),
    [gridColor, tickColor]
  );

  // Macro energy ratio
  const macroEnergy = useMemo(() => {
    const pKcal = averages.protein * 4;
    const cKcal = averages.carbs * 4;
    const fKcal = averages.fat * 9;
    const sum = pKcal + cKcal + fKcal;
    if (sum <= 0) return { pPct: 0, cPct: 0, fPct: 0 };
    return {
      pPct: Math.round((pKcal / sum) * 100),
      cPct: Math.round((cKcal / sum) * 100),
      fPct: Math.round((fKcal / sum) * 100),
    };
  }, [averages]);

  const sixTargets = getSixGroupTargetsByCalories(dataset.targets.calories);

  // Rule-based analysis report
  const analyticsInsights = useMemo(() => {
    const list: Array<{ type: 'info' | 'positive' | 'nudge'; title: string; body: string }> = [];
    if (averages.loggedDaysCount < 2) {
      list.push({
        type: 'info',
        title: '目前紀錄不足，暫時無法完整評估',
        body: '選定區間內完整飲食紀錄少於 2 天，建議連續記錄至少 2–3 天後再檢視趨勢與平均值。',
      });
      return list;
    }

    if (averages.protein < dataset.targets.protein * 0.8) {
      list.push({
        type: 'nudge',
        title: '區間平均蛋白質偏低',
        body: `平均每日蛋白質 ${averages.protein} g（參考目標 ${dataset.targets.protein} g），建議在早午餐穩定加入豆漿、雞蛋、豆腐或瘦肉。`,
      });
    } else {
      list.push({
        type: 'positive',
        title: '蛋白質攝取穩定達標',
        body: `平均每日攝取 ${averages.protein} g 蛋白質，符合目前個人設定需求。`,
      });
    }

    if (averages.sixGroups.vegetables < sixTargets.vegetables * 0.65) {
      list.push({
        type: 'nudge',
        title: '蔬菜攝取仍有提升空間',
        body: `平均每日蔬菜約 ${averages.sixGroups.vegetables} 份（建議 ${sixTargets.vegetables} 份），外食時可多加點燙青菜或生菜沙拉。`,
      });
    }

    if (averages.fiber < 20) {
      list.push({
        type: 'nudge',
        title: '膳食纖維平均攝取低於 20 g',
        body: `目前平均膳食纖維 ${averages.fiber} g，可將部分白飯改為糙米或地瓜，並搭配芭樂、毛豆或高纖豆漿。`,
      });
    }

    if (averages.sodium > 2400) {
      list.push({
        type: 'nudge',
        title: '平均估算鈉含量高於 2400 mg',
        body: `區間平均估算鈉含量為 ${averages.sodium} mg，建議外食麵食少喝湯、便當減少淋滷汁。`,
      });
    }

    if (averages.waterMl > 0 && averages.waterMl < dataset.targets.waterMl * 0.75) {
      list.push({
        type: 'nudge',
        title: '平均飲水量尚可增加',
        body: `有紀錄日之平均飲水為 ${averages.waterMl} mL，建議隨身攜帶水壺分次補充。`,
      });
    }

    return list;
  }, [averages, dataset.targets, sixTargets.vegetables]);

  return (
    <div className="space-y-6">
      {/* Header & Range Filter */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            依實際飲食、飲水與體重紀錄即時計算 · 區間共 {dateList.length} 天（有紀錄 {averages.loggedDaysCount} 天）
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            營養分析與健康趨勢
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {[
              { id: '7d', label: '最近 7 天' },
              { id: '30d', label: '最近 30 天' },
              { id: 'custom', label: '自訂區間' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRangePreset(tab.id as RangePreset)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  rangePreset === tab.id
                    ? 'bg-[#82A88D] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {rangePreset === 'custom' && (
            <div className="flex items-center gap-1.5 text-xs">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-num"
              />
              <span className="text-[var(--text-muted)]">至</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="min-h-[38px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 font-num"
              />
            </div>
          )}
        </div>
      </section>

      {/* Empty State Prompt */}
      {averages.loggedDaysCount === 0 ? (
        <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center space-y-3">
          <BarChart3 className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            目前紀錄不足，暫時無法繪製完整趨勢分析
          </h2>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
            此區間尚無飲食紀錄。請前往「飲食紀錄」新增餐點，或先切換至「展示模式」檢視 14 天完整範例圖表。
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setActivePage('diary')}
              className="min-h-[40px] px-4 rounded-xl bg-[#82A88D] text-white text-xs font-medium"
            >
              前往記錄飲食
            </button>
            {mode === 'user' && (
              <button
                type="button"
                onClick={() => switchMode('demo', true)}
                className="min-h-[40px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-primary)]"
              >
                體驗展示模式
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Weekly / Period Averages Strip */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: '平均每日熱量', val: `${averages.calories}`, unit: 'kcal' },
              { label: '平均蛋白質', val: `${averages.protein}`, unit: 'g' },
              { label: '平均碳水', val: `${averages.carbs}`, unit: 'g' },
              { label: '平均脂肪', val: `${averages.fat}`, unit: 'g' },
              { label: '平均膳食纖維', val: `${averages.fiber}`, unit: 'g' },
              { label: '平均飲水量', val: `${averages.waterMl}`, unit: 'mL' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
              >
                <div className="text-[11px] text-[var(--text-muted)]">{item.label}</div>
                <div className="text-xl font-bold font-num text-[var(--text-primary)] mt-1">
                  {item.val}{' '}
                  <span className="text-xs font-normal text-[var(--text-muted)]">{item.unit}</span>
                </div>
              </div>
            ))}
          </section>

          {/* Rule-Based Analysis Summary */}
          <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="text-base font-bold text-[var(--text-primary)] mb-1">
              營養分析摘要（規則式飲食評估參考）
            </h2>
            <p className="text-xs text-[var(--text-muted)] mb-4">
              僅依已記錄數據提供一般自我照護方向，不做疾病或營養不良之醫療判定
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {analyticsInsights.map((ins, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 flex items-start gap-2.5"
                >
                  {ins.type === 'positive' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9] shrink-0 mt-0.5" />
                  ) : ins.type === 'nudge' ? (
                    <AlertCircle className="w-4 h-4 text-[#D99B66] shrink-0 mt-0.5" />
                  ) : (
                    <Info className="w-4 h-4 text-[#6FA3C7] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{ins.title}</div>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                      {ins.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Chart Row 1: Calorie Trend + Macro Ratio */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-baseline justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">每日熱量攝取趨勢 (kcal)</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    綠色實線為每日實際攝取，虛線為個人設定目標 ({dataset.targets.calories} kcal)
                  </p>
                </div>
              </div>
              <div className="h-64">
                <Line
                  data={{
                    labels: dailySeries.map((d) => d.shortDate),
                    datasets: [
                      {
                        label: '實際熱量 (kcal)',
                        data: dailySeries.map((d) => d.summary.calories),
                        borderColor: '#82A88D',
                        backgroundColor: 'rgba(130, 168, 141, 0.16)',
                        fill: true,
                        tension: 0.3,
                        pointRadius: 3,
                      },
                      {
                        label: '目標參考線 (kcal)',
                        data: dailySeries.map(() => dataset.targets.calories),
                        borderColor: '#D99B66',
                        borderDash: [5, 5],
                        pointRadius: 0,
                        borderWidth: 1.5,
                      },
                    ],
                  }}
                  options={baseChartOptions}
                />
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)]">三大營養素供能比例</h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  依區間平均公克數換算熱量占比
                </p>
              </div>
              <div className="h-48 my-2">
                <Doughnut
                  data={{
                    labels: [
                      `蛋白質 ${macroEnergy.pPct}%`,
                      `碳水化合物 ${macroEnergy.cPct}%`,
                      `脂肪 ${macroEnergy.fPct}%`,
                    ],
                    datasets: [
                      {
                        data: [averages.protein * 4, averages.carbs * 4, averages.fat * 9],
                        backgroundColor: ['#82A88D', '#D99B66', '#9B8EC4'],
                        borderWidth: 0,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '64%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: tickColor, boxWidth: 12, font: { size: 11 } },
                      },
                    },
                  }}
                />
              </div>
              <div className="text-xs text-[var(--text-muted)] text-center font-num">
                DRIs 參考：碳水 50–65% · 蛋白 10–20% · 脂肪 20–30%
              </div>
            </div>
          </section>

          {/* Chart Row 2: Daily Macro Comparison + Six Food Groups */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                平均每日巨量營養素 vs 目標比較 (g)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                明確對照實際平均公克數與個人設定參考量
              </p>
              <div className="h-64">
                <Bar
                  data={{
                    labels: ['蛋白質 (g)', '碳水化合物 (g)', '脂肪 (g)', '膳食纖維 (g)'],
                    datasets: [
                      {
                        label: '區間平均攝取 (g)',
                        data: [averages.protein, averages.carbs, averages.fat, averages.fiber],
                        backgroundColor: '#82A88D',
                        borderRadius: 6,
                      },
                      {
                        label: '每日目標參考 (g)',
                        data: [
                          dataset.targets.protein,
                          dataset.targets.carbs,
                          dataset.targets.fat,
                          dataset.targets.fiber,
                        ],
                        backgroundColor: 'rgba(111, 163, 199, 0.45)',
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={baseChartOptions}
                />
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                六大類食物攝取完整度（份數達成 %）
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-2">
                相對於「我的餐盤」建議份數之達成率
              </p>
              <div className="h-64">
                <Radar
                  data={{
                    labels: ['全穀雜糧', '豆魚蛋肉', '蔬菜類', '水果類', '乳品類', '油脂堅果'],
                    datasets: [
                      {
                        label: '實際平均達成率 (%)',
                        data: [
                          Math.min(130, Math.round((averages.sixGroups.grains / sixTargets.grains) * 100)),
                          Math.min(130, Math.round((averages.sixGroups.protein / sixTargets.protein) * 100)),
                          Math.min(130, Math.round((averages.sixGroups.vegetables / sixTargets.vegetables) * 100)),
                          Math.min(130, Math.round((averages.sixGroups.fruits / sixTargets.fruits) * 100)),
                          Math.min(130, Math.round((averages.sixGroups.dairy / sixTargets.dairy) * 100)),
                          Math.min(130, Math.round((averages.sixGroups.fats / sixTargets.fats) * 100)),
                        ],
                        backgroundColor: 'rgba(130, 168, 141, 0.25)',
                        borderColor: '#82A88D',
                        pointBackgroundColor: '#82A88D',
                      },
                      {
                        label: '100% 建議基準',
                        data: [100, 100, 100, 100, 100, 100],
                        borderColor: 'rgba(217, 155, 102, 0.7)',
                        borderDash: [4, 4],
                        backgroundColor: 'transparent',
                        pointRadius: 0,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { color: tickColor, boxWidth: 12, font: { size: 11 } },
                      },
                    },
                    scales: {
                      r: {
                        beginAtZero: true,
                        max: 130,
                        grid: { color: gridColor },
                        angleLines: { color: gridColor },
                        pointLabels: { color: tickColor, font: { size: 11 } },
                        ticks: { display: false },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </section>

          {/* Chart Row 3: Sugar/Fiber + Sodium */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                膳食纖維與糖攝取趨勢 (g)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                纖維建議 ≥ 25 g/日 · WHO 游離糖建議 &lt; 25–50 g/日
              </p>
              <div className="h-60">
                <Bar
                  data={{
                    labels: dailySeries.map((d) => d.shortDate),
                    datasets: [
                      {
                        label: '膳食纖維 (g)',
                        data: dailySeries.map((d) => d.summary.fiber),
                        backgroundColor: '#5F876B',
                        borderRadius: 5,
                      },
                      {
                        label: '糖 (g)',
                        data: dailySeries.map((d) => d.summary.sugar),
                        backgroundColor: '#D99B66',
                        borderRadius: 5,
                      },
                    ],
                  }}
                  options={baseChartOptions}
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                每日鈉攝取趨勢 (mg)
              </h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                成人每日鈉攝取上限參考為 2,400 mg（相當於 6 g 食鹽）
              </p>
              <div className="h-60">
                <Line
                  data={{
                    labels: dailySeries.map((d) => d.shortDate),
                    datasets: [
                      {
                        label: '估算鈉含量 (mg)',
                        data: dailySeries.map((d) => d.summary.sodium),
                        borderColor: '#9B8EC4',
                        backgroundColor: 'rgba(155, 142, 196, 0.16)',
                        fill: true,
                        tension: 0.25,
                      },
                      {
                        label: '2400 mg 參考上限',
                        data: dailySeries.map(() => 2400),
                        borderColor: '#DC2626',
                        borderDash: [5, 5],
                        pointRadius: 0,
                        borderWidth: 1.5,
                      },
                    ],
                  }}
                  options={baseChartOptions}
                />
              </div>
            </div>
          </section>

          {missingMicroInfoCount > 0 && (
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-muted)] flex items-start gap-2">
              <Info className="w-4 h-4 text-[#6FA3C7] shrink-0 mt-0.5" />
              <span>
                資料透明提醒：此區間有 {missingMicroInfoCount} 筆外食或自訂食物的「糖、鈉或膳食纖維」為未提供官方數值狀態，圖表僅依已標示項目加總，不代表該食物含量為零。
              </span>
            </div>
          )}

          {/* Chart Row 4: Water Trend + Weight Trend */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">每日飲水量趨勢 (mL)</h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                對照個人每日飲水目標 ({dataset.targets.waterMl} mL)
              </p>
              <div className="h-56">
                <Bar
                  data={{
                    labels: dailySeries.map((d) => d.shortDate),
                    datasets: [
                      {
                        label: '飲水量 (mL)',
                        data: dailySeries.map((d) => d.waterMl),
                        backgroundColor: '#6FA3C7',
                        borderRadius: 5,
                      },
                    ],
                  }}
                  options={baseChartOptions}
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">體重變化趨勢 (kg)</h3>
              <p className="text-xs text-[var(--text-muted)] mb-3">
                可至「個人設定」持續記錄體重變化
              </p>
              {weightPoints.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-xs text-[var(--text-muted)]">
                  此區間尚無體重紀錄
                </div>
              ) : (
                <div className="h-56">
                  <Line
                    data={{
                      labels: weightPoints.map((w) => formatShortDate(w.date)),
                      datasets: [
                        {
                          label: '體重 (kg)',
                          data: weightPoints.map((w) => w.weightKg),
                          borderColor: '#82A88D',
                          backgroundColor: 'rgba(130, 168, 141, 0.15)',
                          fill: true,
                          tension: 0.25,
                          pointRadius: 4,
                        },
                      ],
                    }}
                    options={{
                      ...baseChartOptions,
                      scales: {
                        ...baseChartOptions.scales,
                        y: {
                          ...baseChartOptions.scales.y,
                          beginAtZero: false,
                        },
                      },
                    }}
                  />
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
