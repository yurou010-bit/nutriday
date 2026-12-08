import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-xl bg-[#82A88D] text-white font-medium transition-colors hover:bg-[#6E9479] whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-2.5 text-sm min-h-[44px]'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>安裝至主畫面</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-medium transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 ${
            compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-2.5 text-sm min-h-[44px]'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0 text-[#5F876B] dark:text-[#9FC2A9]" />
          <span>iOS 安裝 App</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  在 iPhone / iPad 安裝 NutriDay
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="關閉視窗"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                <li>1. 使用 Safari 開啟本網站，點擊下方工具列的「分享」圖示。</li>
                <li>2. 往下滑動選單，點擊「加入主畫面」。</li>
                <li>3. 點擊右上角「新增」，即可像原生健康 App 一樣離線開啟使用。</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#82A88D] py-2.5 text-sm font-medium text-white hover:bg-[#6E9479] transition-colors"
              >
                我知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback informational button on desktop browsers where beforeinstallprompt isn't active yet
  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`flex items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] font-medium transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-2 text-xs min-h-[40px]'
        }`}
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0 text-[#5F876B] dark:text-[#9FC2A9]" />
        <span>PWA 離線安裝說明</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                PWA 應用程式安裝說明
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="關閉視窗"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">
              每日營養 NutriDay 已配置 Web App Manifest 與 Service Worker 快取。部署於 HTTPS 網域後：
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
              <li>• Chrome / Edge：點擊網址列右側的「安裝」圖示即可建立桌面捷徑。</li>
              <li>• Android / iOS：透過瀏覽器選單「加入主畫面」即可全螢幕離線操作。</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-[#82A88D] py-2.5 text-sm font-medium text-white hover:bg-[#6E9479] transition-colors"
            >
              關閉
            </button>
          </div>
        </div>
      )}
    </>
  );
};
