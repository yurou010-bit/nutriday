import React, { useState } from 'react';
import { Droplets, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useNutri } from '../context/NutriContext';

interface WaterModalProps {
  open: boolean;
  onClose: () => void;
}

export const WaterModal: React.FC<WaterModalProps> = ({ open, onClose }) => {
  const {
    dataset,
    selectedDate,
    addWaterLog,
    updateWaterLog,
    deleteWaterLog,
    updateTargets,
    showToast,
  } = useNutri();

  const [customMl, setCustomMl] = useState('300');
  const [customTime, setCustomTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [targetInput, setTargetInput] = useState(String(dataset.targets.waterMl));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMl, setEditMl] = useState('');
  const [editTime, setEditTime] = useState('');

  if (!open) return null;

  const dayLogs = dataset.waterLogs
    .filter((w) => w.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  const totalMl = dayLogs.reduce((sum, w) => sum + w.amountMl, 0);
  const pct = Math.min(100, Math.round((totalMl / Math.max(500, dataset.targets.waterMl)) * 100));

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(customMl);
    if (!Number.isFinite(val) || val <= 0 || val > 3000) {
      showToast('請輸入 1 至 3000 mL 的合理飲水量', 'error');
      return;
    }
    addWaterLog(selectedDate, val, customTime);
  };

  const handleSaveTarget = () => {
    const val = Number(targetInput);
    if (!Number.isFinite(val) || val < 800 || val > 5000) {
      showToast('每日飲水目標建議設定在 800–5000 mL 之間', 'error');
      return;
    }
    updateTargets({
      ...dataset.targets,
      waterMl: Math.round(val),
      isManualOverride: true,
    });
  };

  const startEdit = (id: string, amountMl: number, time: string) => {
    setEditingId(id);
    setEditMl(String(amountMl));
    setEditTime(time);
  };

  const saveEdit = (id: string) => {
    const val = Number(editMl);
    if (!Number.isFinite(val) || val <= 0 || val > 3000) {
      showToast('飲水量需介於 1–3000 mL', 'error');
      return;
    }
    updateWaterLog(id, val, editTime || '12:00');
    setEditingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm sm:p-4">
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="w-10 h-1 bg-[var(--border-hairline)] rounded-full mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6FA3C7]/15 flex items-center justify-center text-[#5A8DB0] dark:text-[#7DB2D6]">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">今日飲水管理</h3>
              <p className="text-xs text-[var(--text-muted)]">
                {selectedDate} · 目標 {dataset.targets.waterMl} mL
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 mb-4">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-2xl font-bold font-num text-[var(--text-primary)]">
              {totalMl.toLocaleString()} <span className="text-sm font-normal text-[var(--text-muted)]">mL</span>
            </span>
            <span className="text-xs font-medium text-[#5A8DB0] dark:text-[#7DB2D6] font-num">
              達成 {pct}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#6FA3C7] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          {totalMl < dataset.targets.waterMl && (
            <p className="text-xs text-[var(--text-muted)] mt-2.5">
              溫馨提醒：距離今日目標尚餘 {dataset.targets.waterMl - totalMl} mL，建議少量多次補充水分即可。
            </p>
          )}
        </div>

        {/* Quick Buttons */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[150, 250, 500].map((ml) => (
            <button
              key={ml}
              type="button"
              onClick={() => addWaterLog(selectedDate, ml)}
              className="min-h-[44px] rounded-xl border border-[#6FA3C7]/40 bg-[#6FA3C7]/10 hover:bg-[#6FA3C7]/20 text-[#3F7396] dark:text-[#8EC2E6] font-medium text-sm font-num transition-colors"
            >
              +{ml} mL
            </button>
          ))}
        </div>

        {/* Custom Input */}
        <form onSubmit={handleAddCustom} className="flex gap-2 mb-5">
          <input
            type="number"
            value={customMl}
            onChange={(e) => setCustomMl(e.target.value)}
            min={10}
            max={3000}
            placeholder="自訂 mL"
            className="flex-1 min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-sm font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#6FA3C7]"
          />
          <input
            type="time"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="w-28 min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-sm font-num text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#6FA3C7]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-[#6FA3C7] hover:bg-[#5B8FB3] text-white font-medium text-sm flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>新增</span>
          </button>
        </form>

        {/* Daily Target Adjust */}
        <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-hairline)]">
          <label className="text-xs font-medium text-[var(--text-secondary)]">
            每日飲水目標設定 (mL)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              step={50}
              className="w-24 min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-sm font-num text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={handleSaveTarget}
              className="min-h-[38px] px-3 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
            >
              更新目標
            </button>
          </div>
        </div>

        {/* Today's Logs */}
        <div>
          <h4 className="text-xs font-semibold text-[var(--text-secondary)] mb-2.5">
            當日飲水明細（{dayLogs.length} 筆）
          </h4>
          {dayLogs.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4 text-center">
              今日尚未記錄飲水，點擊上方快速按鈕即可開始。
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {dayLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
                >
                  {editingId === log.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        type="time"
                        value={editTime}
                        onChange={(e) => setEditTime(e.target.value)}
                        className="w-24 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-num"
                      />
                      <input
                        type="number"
                        value={editMl}
                        onChange={(e) => setEditMl(e.target.value)}
                        className="w-20 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-num"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(log.id)}
                        className="px-2.5 py-1 rounded-lg bg-[#82A88D] text-white text-xs font-medium"
                      >
                        儲存
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-2 py-1 rounded-lg text-xs text-[var(--text-muted)]"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-num text-[var(--text-muted)]">{log.time}</span>
                        <span className="text-sm font-semibold font-num text-[var(--text-primary)]">
                          {log.amountMl} mL
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(log.id, log.amountMl, log.time)}
                          aria-label="編輯飲水紀錄"
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteWaterLog(log.id)}
                          aria-label="刪除飲水紀錄"
                          className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
