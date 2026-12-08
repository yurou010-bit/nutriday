import React, { useState } from 'react';
import { ExternalLink, GraduationCap, Plus, Save, Trash2 } from 'lucide-react';
import { useNutri } from '../context/NutriContext';
import { TeamMember } from '../types/nutrition';

const PALETTE_SWATCHES = [
  { hex: '#82A88D', name: '低飽和鼠尾草綠', role: '主品牌色 · 平衡與自然照護' },
  { hex: '#F7F8F2', name: '柔和米白', role: '淺色模式畫布背景 · 減輕視覺疲勞' },
  { hex: '#223026', name: '深灰綠色', role: '主要閱讀文字 · 高對比易讀性' },
  { hex: '#6FA3C7', name: '柔霧淺藍', role: '水分管理與補充指標' },
  { hex: '#D99B66', name: '暖杏色', role: '熱量與碳水化合物標示' },
  { hex: '#9B8EC4', name: '淡紫色', role: '脂質比例與鈉趨勢輔助' },
];

export const AboutPage: React.FC = () => {
  const { dataset, updateProjectInfo } = useNutri();
  const [courseName, setCourseName] = useState(dataset.projectInfo.courseName);
  const [department, setDepartment] = useState(dataset.projectInfo.department);
  const [semester, setSemester] = useState(dataset.projectInfo.semester);
  const [deployUrl, setDeployUrl] = useState(dataset.projectInfo.deployUrl);
  const [githubUrl, setGithubUrl] = useState(dataset.projectInfo.githubUrl);
  const [members, setMembers] = useState<TeamMember[]>(dataset.projectInfo.members);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProjectInfo({
      courseName: courseName.trim(),
      department: department.trim(),
      semester: semester.trim(),
      deployUrl: deployUrl.trim(),
      githubUrl: githubUrl.trim(),
      members,
    });
  };

  const updateMemberField = (id: string, field: keyof TeamMember, value: string) => {
    setMembers((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));
  };

  const addMember = () => {
    setMembers((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, name: '', role: '專題組員', tasks: '' },
    ]);
  };

  const removeMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <section>
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
          <GraduationCap className="w-4 h-4 text-[#5F876B] dark:text-[#9FC2A9]" />
          <span>大學醫護網頁設計與創作 期末專題說明</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          關於 每日營養 NutriDay
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed max-w-3xl">
          「Every bite matters.」— 本專題致力於透過低壓力、無羞辱感且具實證基礎的飲食與水分紀錄介面，協助大學生、外食族與一般成人提升健康識能（Health Literacy）與日常自我照護能力。
        </p>
      </section>

      {/* Core Concept & Nursing Health Promotion Value */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            專題設計理念與醫護健康促進價值
          </h2>
          <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>
              <strong>1. 提升健康識能（Health Literacy）：</strong>將專業的 BMR、TDEE、DRIs 與國健署「我的餐盤」轉化為直覺進度圖與生活化飲食回饋。
            </li>
            <li>
              <strong>2. 貼近臺灣本土飲食文化：</strong>內建 126 種臺灣常見外食（便當、麵食、超商組合、手搖飲、傳統小吃），並明確區分官方資料庫參考值與估算值。
            </li>
            <li>
              <strong>3. 醫護倫理與安全防線：</strong>納入未成年人、懷孕、哺乳及特殊疾病照護者防呆提示，嚴禁將單日飲食差異判定為疾病，並強調資料本機隱私保護。
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            五大核心網頁架構與技術規格
          </h2>
          <ul className="space-y-2 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
            <li>• <strong>首頁總覽 Dashboard：</strong>即時熱量環、三大營養素、飲水與六大類食物進度。</li>
            <li>• <strong>飲食紀錄 Food Diary：</strong>完整 CRUD、複製餐點、IndexedDB 照片紀錄與智慧推薦。</li>
            <li>• <strong>營養分析 Nutrition Analytics：</strong>Chart.js 7/30 日趨勢、供能比、糖鈉纖維與規則式摘要。</li>
            <li>• <strong>營養知識 Nutrition Library：</strong>11 篇實證衛教文章與國健署／WHO 權威來源連結。</li>
            <li>• <strong>個人設定 My Profile：</strong>BMI/BMR/TDEE 公式計算、體重追蹤、CSV/JSON 備份與週報列印。</li>
          </ul>
          <div className="pt-2 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
            使用技術：React 19 · TypeScript · Tailwind CSS v4 · Chart.js · Lucide Icons · LocalStorage &amp; IndexedDB · PWA (Web App Manifest + Service Worker)
          </div>
        </div>
      </section>

      {/* Color Palette */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)] mb-3">
          視覺風格與色彩系統（Apple Health × 簡約日系療癒風）
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PALETTE_SWATCHES.map((sw) => (
            <div
              key={sw.hex}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3"
            >
              <div
                className="h-10 rounded-lg border border-black/10 mb-2"
                style={{ backgroundColor: sw.hex }}
              />
              <div className="text-xs font-semibold text-[var(--text-primary)]">{sw.name}</div>
              <div className="text-[11px] font-num text-[var(--text-muted)]">{sw.hex}</div>
              <div className="text-[11px] text-[var(--text-secondary)] mt-1">{sw.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Editable Team Division & Deployment Info */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              課程資訊、組員分工與發布網址（可編輯並儲存於本機）
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              為避免捏造資訊，組員姓名與尚未完成之發布網址保留空白可編輯欄位，請同學自行填入實際分工。
            </p>
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-4 rounded-xl bg-[#82A88D] hover:bg-[#6E9479] text-white text-xs font-medium flex items-center gap-1.5 whitespace-nowrap self-start"
          >
            <Save className="w-3.5 h-3.5" />
            <span>儲存專題資訊</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              課程名稱
            </label>
            <input
              type="text"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              系所單位
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              學年度
            </label>
            <input
              type="text"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              網站發布網址（GitHub Pages / Netlify 等）
            </label>
            <input
              type="url"
              value={deployUrl}
              onChange={(e) => setDeployUrl(e.target.value)}
              placeholder="尚未填寫發布網址（例如 https://...）"
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              專案原始碼連結（選填）
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="w-full min-h-[40px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">組員分工名單</h3>
            <button
              type="button"
              onClick={addMember}
              className="min-h-[34px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增組員欄位</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {members.map((m, idx) => (
              <div
                key={m.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3"
              >
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => updateMemberField(m.id, 'name', e.target.value)}
                  placeholder={`組員 ${idx + 1} 姓名／學號`}
                  className="sm:col-span-3 min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs"
                />
                <input
                  type="text"
                  value={m.role}
                  onChange={(e) => updateMemberField(m.id, 'role', e.target.value)}
                  placeholder="負責角色"
                  className="sm:col-span-4 min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs"
                />
                <input
                  type="text"
                  value={m.tasks}
                  onChange={(e) => updateMemberField(m.id, 'tasks', e.target.value)}
                  placeholder="具體工作項目"
                  className="sm:col-span-4 min-h-[38px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeMember(m.id)}
                  aria-label="刪除組員欄位"
                  className="sm:col-span-1 min-h-[36px] flex items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </form>

      {/* References */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          官方資料參考來源與設計規範
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {[
            {
              label: '衛生福利部食品藥物管理署 — 食品營養成分資料庫',
              url: 'https://consumer.fda.gov.tw/Food/TFND.aspx?nodeID=178',
            },
            {
              label: '衛生福利部國民健康署 — 我的餐盤與每日飲食指南',
              url: 'https://www.hpa.gov.tw/Pages/List.aspx?nodeid=4686',
            },
            {
              label: '衛生福利部國民健康署 — 國人膳食營養素參考攝取量 (DRIs)',
              url: 'https://www.hpa.gov.tw/Pages/List.aspx?nodeid=4247',
            },
            {
              label: '世界衛生組織 WHO — Healthy diet 飲食指導方針',
              url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
            },
          ].map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[#4E765A] dark:text-[#9FC2A9] hover:bg-[var(--bg-subtle)]"
            >
              <span className="truncate">{ref.label}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
