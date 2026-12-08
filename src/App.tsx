/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { NutriProvider, useNutri } from './context/NutriContext';
import { AppShell } from './components/AppShell';
import { ToastContainer } from './components/ToastContainer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardPage } from './pages/DashboardPage';
import { FoodDiaryPage } from './pages/FoodDiaryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { LibraryPage } from './pages/LibraryPage';
import { ProfilePage } from './pages/ProfilePage';
import { AboutPage } from './pages/AboutPage';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || '未知錯誤' };
  }

  handleRecover = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8F2] text-[#223026] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E2E7DA] bg-white p-6 space-y-4 shadow-sm">
            <h1 className="text-lg font-bold">頁面載入時發生異常</h1>
            <p className="text-sm text-[#4D5E52] leading-relaxed">
              可能是本機快取或資料格式不相容所致。您的飲食資料仍保存在裝置內，請點擊下方按鈕重新載入頁面。
            </p>
            <p className="text-xs font-mono text-[#6C7D71] break-all">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="w-full min-h-[44px] rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-sm font-medium transition-colors"
            >
              清除頁面快取並重新載入
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const PageRouter: React.FC = () => {
  const { activePage } = useNutri();

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'diary':
        return <FoodDiaryPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'library':
        return <LibraryPage />;
      case 'profile':
        return <ProfilePage />;
      case 'about':
        return <AboutPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activePage}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      >
        {renderPage()}
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <NutriProvider>
        <AppShell>
          <PageRouter />
        </AppShell>
        <OnboardingModal />
        <ToastContainer />
        <OfflineIndicator />
      </NutriProvider>
    </AppErrorBoundary>
  );
}
