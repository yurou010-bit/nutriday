# 每日營養 NutriDay — Every bite matters.

個人化每日飲食紀錄與營養健康管理平台（大學醫護網頁設計與創作期末專題）。

## 技術架構
- **前端框架**：React 19 + TypeScript + Vite
- **樣式系統**：Tailwind CSS v4（支援深色 / 淺色模式切換）
- **視覺化圖表**：Chart.js (`react-chartjs-2`)
- **離線與本機儲存**：LocalStorage + IndexedDB（餐次照片）
- **PWA 支援**：`vite-plugin-pwa`（Web App Manifest、Service Worker 離線快取、桌面與手機主畫面安裝）

## 本機開發與建置
```bash
npm install
npm run dev       # 啟動開發伺服器 (port 3000)
npm run lint      # TypeScript 型別檢查
npm run build     # 建置生產版本至 dist/
```

## 部署至 GitHub Pages 或 Netlify
- **Netlify**：連結 GitHub 儲存庫後，建置指令設為 `npm run build`，發布目錄設為 `dist`。
- **GitHub Pages**：執行 `npm run build` 後將 `dist/` 內容部署至 `gh-pages` 分支（若部署於子路徑如 `/nutriday/`，可於 `vite.config.ts` 設定 `base: '/nutriday/'`）。

## 醫護與隱私聲明
本平台提供一般營養資訊與健康管理參考，不能取代醫師或營養師的專業評估與個別化建議。所有個人健康與飲食紀錄預設儲存在使用者裝置本機。
