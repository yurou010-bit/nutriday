import React from 'react';
import {
  BarChart3,
  BookOpen,
  GraduationCap,
  Home,
  Leaf,
  Moon,
  Sparkles,
  Sun,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import { AppPage } from '../types/nutrition';
import { PWAInstallButton } from './PWAInstallButton';

const PRIMARY_NAV: Array<{
  id: AppPage;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: '首頁總覽', shortLabel: '首頁', icon: Home },
  { id: 'diary', label: '飲食紀錄', shortLabel: '飲食', icon: UtensilsCrossed },
  { id: 'analytics', label: '營養分析', shortLabel: '分析', icon: BarChart3 },
  { id: 'library', label: '營養知識', shortLabel: '知識', icon: BookOpen },
  { id: 'profile', label: '個人設定', shortLabel: '我的', icon: User },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activePage, setActivePage, theme, toggleTheme, mode, switchMode } = useNutri();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 lg:fixed lg:inset-y-0 lg:left-0 border-r border-[var(--border-hairline)] bg-[var(--bg-surface)] z-30 no-print">
        <div className="px-6 pt-6 pb-5 border-b border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-[#82A88D] flex items-center justify-center text-white shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-[var(--text-primary)] leading-tight">
                每日營養 NutriDay
              </div>
              <div className="text-[11px] text-[var(--text-muted)] tracking-wide">
                Every bite matters.
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="主導覽列">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#82A88D]/16 text-[#4E765A] dark:text-[#9FC2A9] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setActivePage('about')}
              className={`w-full min-h-[42px] px-3.5 rounded-xl flex items-center gap-3 text-xs font-medium transition-colors whitespace-nowrap ${
                activePage === 'about'
                  ? 'bg-[#82A88D]/16 text-[#4E765A] dark:text-[#9FC2A9] font-semibold'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>關於專題與課程說明</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-[var(--border-hairline)] space-y-2.5">
          {mode === 'demo' ? (
            <button
              type="button"
              onClick={() => switchMode('user')}
              className="w-full min-h-[40px] px-3 rounded-xl border border-[#D99B66]/60 bg-[#D99B66]/12 text-[#8E592C] dark:text-[#E2A977] text-xs font-medium hover:bg-[#D99B66]/20 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>結束展示 · 切回正式紀錄</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('demo', true)}
              className="w-full min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#5F876B] dark:text-[#9FC2A9]" />
              <span>載入展示範例模式</span>
            </button>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 min-h-[40px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>深色模式</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                  <span>淺色模式</span>
                </>
              )}
            </button>
          </div>

          <PWAInstallButton />
        </div>
      </aside>

      {/* Mobile Top Header (48px compact height) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 px-4 flex items-center justify-between border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md no-print">
        <button
          type="button"
          onClick={() => setActivePage('dashboard')}
          className="flex items-center gap-2 min-w-0"
        >
          <div className="w-7 h-7 rounded-lg bg-[#82A88D] flex items-center justify-center text-white shrink-0">
            <Leaf className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold tracking-tight truncate">每日營養 NutriDay</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage('about')}
            aria-label="關於專題"
            className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg transition-colors ${
              activePage === 'about'
                ? 'text-[#4E765A] dark:text-[#9FC2A9] bg-[#82A88D]/15'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="切換深淺色模式"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-[252px] pb-20 lg:pb-10">
        {/* Demo Mode Contextual Banner (non-sticky so it scrolls naturally) */}
        {mode === 'demo' && (
          <div className="border-b border-[#D99B66]/40 bg-[#D99B66]/12 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs no-print">
            <div className="flex items-center gap-2 text-[#7D4D23] dark:text-[#ECC29B]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                <strong>展示模式（Demo Mode）</strong>：目前顯示 14 天示範飲食與分析資料，與您的正式個人紀錄完全分開儲存。
              </span>
            </div>
            <button
              type="button"
              onClick={() => switchMode('user')}
              className="px-3 py-1 rounded-lg bg-[var(--bg-surface)] border border-[#D99B66]/50 text-[#7D4D23] dark:text-[#ECC29B] font-medium hover:bg-[var(--bg-subtle)] whitespace-nowrap"
            >
              切換回正式紀錄
            </button>
          </div>
        )}

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}

          {/* Medical & Privacy Footer */}
          <footer className="mt-10 pt-5 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)] space-y-1.5 no-print">
            <p className="font-medium text-[var(--text-secondary)]">
              健康管理與專業安全聲明：本平台提供一般營養資訊與健康管理參考，不能取代醫師或營養師的專業評估與個別化建議。
            </p>
            <p>
              隱私保護：所有飲食紀錄、體重、身體數值與餐次照片皆預設儲存在您的裝置本機（LocalStorage 與 IndexedDB），不會傳送至外部伺服器。
            </p>
          </footer>
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (60px height) */}
      <nav
        aria-label="行動版主導覽列"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[60px] grid grid-cols-5 items-center border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md no-print"
      >
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
              className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                isActive
                  ? 'text-[#4E765A] dark:text-[#9FC2A9] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-[20px] h-[20px]" />
              <span className="text-[11px] leading-tight whitespace-nowrap">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
