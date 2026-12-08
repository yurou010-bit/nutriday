import React, { useState } from 'react';
import { Leaf, Sparkles, ArrowRight, X } from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import { ActivityLevel, BiologicalSex, HealthGoal } from '../types/nutrition';
import { ACTIVITY_FACTORS } from '../utils/nutritionMath';

export const OnboardingModal: React.FC = () => {
  const { dataset, mode, updateProfile, completeOnboarding, switchMode } = useNutri();
  const [name, setName] = useState(dataset.profile.name === '使用者' ? '' : dataset.profile.name);
  const [age, setAge] = useState(String(dataset.profile.age));
  const [sex, setSex] = useState<BiologicalSex>(dataset.profile.sex);
  const [heightCm, setHeightCm] = useState(String(dataset.profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(dataset.profile.weightKg));
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(dataset.profile.activityLevel);
  const [goal, setGoal] = useState<HealthGoal>(dataset.profile.goal);
  const [error, setError] = useState('');

  if (mode === 'demo' || dataset.onboardingCompleted) {
    return null;
  }

  const handleSaveAndStart = (e: React.FormEvent) => {
    e.preventDefault();
    const numAge = Number(age);
    const numHeight = Number(heightCm);
    const numWeight = Number(weightKg);

    if (!Number.isFinite(numAge) || numAge < 10 || numAge > 110) {
      setError('請輸入合理的年齡（10–110 歲）');
      return;
    }
    if (!Number.isFinite(numHeight) || numHeight < 100 || numHeight > 230) {
      setError('請輸入合理的身高（100–230 cm）');
      return;
    }
    if (!Number.isFinite(numWeight) || numWeight < 25 || numWeight > 250) {
      setError('請輸入合理的體重（25–250 kg）');
      return;
    }

    updateProfile(
      {
        ...dataset.profile,
        name: name.trim() || '使用者',
        age: Math.round(numAge),
        sex,
        heightCm: Math.round(numHeight * 10) / 10,
        weightKg: Math.round(numWeight * 10) / 10,
        activityLevel,
        goal,
      },
      true
    );
    completeOnboarding();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#82A88D]/15 flex items-center justify-center text-[#5F876B] dark:text-[#9FC2A9] shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                歡迎來到 每日營養 NutriDay
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Every bite matters. · 個人資料僅儲存於您的裝置本機
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={completeOnboarding}
            className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>略過</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={handleSaveAndStart} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                如何稱呼您（選填）
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：小安"
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                生理性別（計算 BMR 公式用）
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSex('female')}
                  className={`min-h-[42px] rounded-xl border text-sm font-medium transition-colors ${
                    sex === 'female'
                      ? 'border-[#82A88D] bg-[#82A88D]/15 text-[#4E765A] dark:text-[#9FC2A9]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  女性
                </button>
                <button
                  type="button"
                  onClick={() => setSex('male')}
                  className={`min-h-[42px] rounded-xl border text-sm font-medium transition-colors ${
                    sex === 'male'
                      ? 'border-[#82A88D] bg-[#82A88D]/15 text-[#4E765A] dark:text-[#9FC2A9]'
                      : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  男性
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                年齡
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min={10}
                max={110}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
              />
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
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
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
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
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
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
              >
                {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {ACTIVITY_FACTORS[key].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                健康目標
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value as HealthGoal)}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
              >
                <option value="balanced">均衡飲食</option>
                <option value="maintain">維持體重</option>
                <option value="lose">健康減重（溫和赤字）</option>
                <option value="gain">健康增重</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
          )}

          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            本平台提供一般營養資訊與健康管理參考，不能取代醫師或營養師的專業評估與個別化建議。
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="submit"
              className="flex-1 min-h-[44px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>計算參考需求並開始</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => switchMode('demo', true)}
              className="min-h-[44px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-[var(--text-primary)] font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9]" />
              <span>直接體驗展示模式</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
