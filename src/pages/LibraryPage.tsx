import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, ExternalLink, Search, X } from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '../data/knowledgeArticles';
import { KnowledgeArticle } from '../types/nutrition';

const CATEGORIES = [
  '全部',
  '基礎飲食架構',
  '營養素解析',
  '熱量與體位',
  '外食與標籤',
  '迷思破解',
] as const;

export const LibraryPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('全部');
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeArticle]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KNOWLEDGE_ARTICLES.filter((art) => {
      if (category !== '全部' && art.category !== category) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            衛生福利部國民健康署 · 食藥署 · WHO · 國人膳食營養素參考攝取量 DRIs
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            營養知識與健康衛教中心
          </h1>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜尋文章主題或關鍵字..."
            className="w-full min-h-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] pl-10 pr-4 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#82A88D]"
          />
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat
                ? 'bg-[#82A88D] text-white'
                : 'border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-muted)]">
          找不到符合「{search}」的衛教文章。
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((art) => (
            <article
              key={art.id}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between transition-transform hover:-translate-y-0.5"
            >
              <div
                onClick={() => setActiveArticle(art)}
                className="cursor-pointer group"
              >
                <div className="aspect-[4/3] bg-[var(--bg-subtle)] relative overflow-hidden">
                  <img
                    src={art.coverImage}
                    alt={art.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>

                <div className="p-5">
                  <div className="text-xs text-[var(--text-muted)]">
                    {art.category} · 閱讀約 {art.readMinutes} 分鐘
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[#4E765A] dark:group-hover:text-[#9FC2A9] mt-1.5 leading-snug transition-colors">
                    {art.title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed line-clamp-3">
                    {art.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-[var(--border-hairline)]">
                <span className="text-[11px] text-[var(--text-muted)] truncate max-w-[60%]">
                  來源：{art.sources[0]?.org}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(art)}
                  className="min-h-[36px] px-3 rounded-lg bg-[#82A88D]/14 hover:bg-[#82A88D] text-[#4E765A] dark:text-[#9FC2A9] hover:text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>閱讀全文</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Article Reader Modal via Portal so it always covers the viewport cleanly */}
      {activeArticle &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="article-modal-title"
            onClick={() => setActiveArticle(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Compact Sticky Header */}
              <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <span className="text-xs font-medium text-[var(--text-muted)] truncate">
                  {activeArticle.category} · 閱讀約 {activeArticle.readMinutes} 分鐘
                </span>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="關閉文章"
                  className="min-w-[36px] min-h-[36px] px-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span>關閉</span>
                </button>
              </div>

              {/* Scrollable Body (Image scrolls smoothly with article content) */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                <div className="h-44 sm:h-56 w-full bg-[var(--bg-subtle)] overflow-hidden">
                  <img
                    src={activeArticle.coverImage}
                    alt={activeArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>

                <div className="p-5 sm:p-7 space-y-5">
                  <div>
                    <h2
                      id="article-modal-title"
                      className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] leading-snug"
                    >
                      {activeArticle.title}
                    </h2>
                    <p className="text-sm text-[var(--text-secondary)] mt-2.5 leading-relaxed">
                      {activeArticle.summary}
                    </p>
                  </div>

                  {activeArticle.sections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]"
                    >
                      <h3 className="text-base font-bold text-[var(--text-primary)]">
                        {sec.heading}
                      </h3>
                      {sec.body.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-sm text-[var(--text-secondary)] leading-relaxed"
                        >
                          {p}
                        </p>
                      ))}
                      {sec.bullets && (
                        <ul className="list-disc pl-5 space-y-2 mt-2 marker:text-[#82A88D]">
                          {sec.bullets.map((b, bIdx) => (
                            <li
                              key={bIdx}
                              className="text-sm text-[var(--text-secondary)] leading-relaxed"
                            >
                              {b}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}

                  <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2 text-xs">
                    <div className="font-semibold text-[var(--text-primary)]">
                      適用範圍與專業提醒
                    </div>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      {activeArticle.applicableScope}
                    </p>
                    <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5">
                      <div className="font-semibold text-[var(--text-primary)]">
                        官方參考資料來源
                      </div>
                      {activeArticle.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-[#4E765A] dark:text-[#9FC2A9] hover:underline"
                        >
                          <span>
                            {src.org} — {src.title}
                          </span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
