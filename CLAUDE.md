# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 專案說明

SubFit Blog 是 SubFit 英文沉浸式訓練工具的行銷部落格，以繁體中文撰寫文章，部署於 Vercel。目的是透過 SEO 文章吸引想用沉浸式方式學英文的使用者，引導至 https://subfit.vercel.app。

## 架構決策

**為什麼獨立建站，不做在主 app 裡？**
主 app（`/mnt/f/ccc/subfit`）是 React + Vite SPA，Google 爬蟲只能看到空殼 HTML，SEO 幾乎為零。
Astro 輸出純靜態 HTML，爬蟲完整可讀。兩個 repo 完全獨立，互不影響。

**為什麼不遷移主 app 到 Next.js？**
遷移成本約 1-2 週，主 app 的訓練功能也不需要 SSR。代價不划算。

## 部署策略

- **正式網址**：`https://blog.subfit.app`（`astro.config.mjs` 的 `site` 已設定）。`subfit-blog.vercel.app` 會 307 轉址到正式網域。
- **發佈流程**：Vercel 專案已接 GitHub，**push 到 `main` 就會自動部署到 Production**，不需要另外跑 `vercel --prod`。WSL 沒有 GitHub 憑證，push 由使用者自己做。
- **CLI 部署**：`vercel --prod` 會直接上傳本機檔案（包含還沒 commit 的改動），只在 GitHub 推不上去時使用；`vercel` 不加 `--prod` 是部署 Preview。
- **部署後檢查**：用 `curl` 確認 `https://blog.subfit.app` 的頁面回 200。要打正式網域，打 `subfit-blog.vercel.app` 只會得到 307。

## 常用指令

```sh
npm run dev      # 啟動開發伺服器（localhost:4321）
npm run build    # 建置靜態網站至 ./dist/
npm run preview  # 預覽建置結果
git push         # 推到 main 即自動部署到正式網站
vercel           # 部署 Preview（不影響正式網站）
```

> Git Bash 無法直接執行 `astro` 指令，一律用 `npm run <script>`。

> ⚠️ **一律在 WSL 跑，不要用 Git Bash**：`node_modules` 的 rollup 原生模組是平台相依的（Linux 與 Windows 各一份）。在 WSL 跑過 `npm install` 後，node_modules 變成 Linux 版，Git Bash 會報 `Cannot find module '@rollup/rollup-win32-x64-msvc'`（反之亦然）。兩個環境間切換會讓 npm 一直重整原生模組，故統一在 WSL：`wsl` → `cd /mnt/f/ccc/subfit-blog` → `npm run dev`。`dev` 腳本已內建 `--host`，直接 `npm run dev` 即可（不用再加 `-- --host`）。部署不受影響（Vercel 用乾淨 Linux 環境 build）。

> 🐢 **`npm run dev` 啟動要 1～2 分鐘，終端機看起來像卡住，其實沒有**（2026-10 實測：astro ready 約 51 秒，含 npx 啟動總計約 92 秒）：
> - **原因**：專案放在 `/mnt/f`（Windows 磁碟），WSL 透過 9P 跨檔案系統讀檔，每個檔案都有延遲；Vite dev 模式啟動時要逐一讀取、轉換上百個 `node_modules` 模組，所以被放大。`npm run build` 一次性打包反而只要約 30 秒。
> - **怎麼確認沒卡死**：`npx astro dev --verbose` 會看到 `vite:load` / `vite:transform` 持續滾動；或另開終端 `curl -I http://localhost:4321/`。
> - **Port 被佔用**：Vite 會自動改用 4322、4323…，以終端機印出的 `Local` 網址為準；殘留的 dev/preview 行程可用 `ps aux | grep astro` 找出後 kill。
> - **改善選項**：①等它跑完（第一次開頁也慢，之後就快）；②只看成果用 `npm run build && npm run preview`；③根本解：把專案搬到 WSL 原生磁碟（如 `~/projects/subfit-blog`），dev 啟動可降到數秒，Windows 端改用 `\\wsl$\...` 存取、VS Code 用 WSL 模式開。

## 架構概覽

- **內容層**：所有部落格文章放在 `src/content/blog/`，支援 `.md` / `.mdx`。Schema 定義在 `src/content.config.ts`，frontmatter 必填欄位為 `title`、`description`、`pubDate`。
- **路由層**：`src/pages/blog/[...slug].astro` 動態路由對應每篇文章；`src/pages/index.astro` 是品牌首頁（Hero／訓練流程／功能／截圖／文章／價格／FAQ／CTA）。
- **版型層**：`src/layouts/BlogPost.astro` 是所有文章共用的 layout，底部已內建 CTA 區塊，導向 SubFit 主站。
- **全域設定**：`src/consts.ts` 存放 `SITE_TITLE` 與 `SITE_DESCRIPTION`；`astro.config.mjs` 設定 site URL、MDX 與 sitemap 整合。

## 新增文章

在 `src/content/blog/` 建立 `.mdx` 檔，frontmatter 格式：

```yaml
---
title: '文章標題'
description: '文章摘要（也用於 SEO meta description）'
pubDate: 'YYYY-MM-DD'
heroImage: './hero.jpg'   # 可選，放在同目錄或 src/assets/
draft: true               # 可選，設為 true 即隱藏（不產生頁面、不進列表/RSS/sitemap）
summary: '2–3 句直接回答標題的問題'   # 建議填（AEO）：標題下「重點摘要」框
faqs:                      # 建議填（AEO）：文末「常見問題」＋ FAQPage 結構化資料
  - question: '問題？'
    answer: '答案'
---
```

- **AEO（讓 AI 引擎引用）**：`summary` 與 `faqs` 只從文章原文整理，不新增說法；結構化資料集中在 `src/data/schema.ts`，用 `<JsonLd>` 元件輸出，不要在頁面手寫 JSON-LD。`/llms.txt` 由 `src/pages/llms.txt.ts` 自動產生。

- **有附圖的文章**：一篇一個資料夾，如 `src/content/blog/<slug>/index.mdx`，圖片放同資料夾，用 `![說明](./1.jpg)` 引用（Astro 會自動轉 webp）。網址仍是 `/blog/<slug>/`。
- **表格**：MDX 已開 GFM（`astro.config.mjs` 的 `mdx({ gfm: true })`）。儲存格內**不要寫 `<br/>`**，MDX 會當成 JSX 元件，整個表格就不會被解析。
- **從 Threads 轉文章**：使用者把貼文文字和附圖放在 `threads-import/`（已加入 gitignore），同一則貼文的檔案用相同編號開頭（如 `01-xxx.txt`、`01-xxx-1.jpg`）。擴寫時保留使用者原本的觀點，SubFit 功能要對照主 app 程式碼確認後才寫。

## 注意事項

- `BlogPost.astro` 的 `<html lang="zh-TW">` 是刻意設定，文章為繁體中文。
- CTA 按鈕（導向 subfit.vercel.app）定義在 `BlogPost.astro` layout 內，所有文章共用，不需在各篇文章重複加。
- 品牌色與共用樣式（`.btn`、`.cta-box`、`.eyebrow`）集中在 `src/styles/global.css` 的 CSS 變數，**不要在頁面寫死色碼**。品牌素材（logo、icon、og-image）取自主 app 的 `public/`。
- 首頁 App 截圖：把圖片放進 `src/assets/screenshots/`（依檔名排序），首頁會自動顯示截圖區；資料夾為空時該區塊隱藏。
- FAQ 內容在 `src/data/faqs.ts`，`/faq` 與首頁精選共用。
- **金源獎入圍（2026 第一屆，生活健康教育組 年度十強）**：文字集中在 `src/consts.ts` 的 `AWARD`（屆次／名稱／組別／結果分開存），出現在三處：
  - 首頁 Hero 徽章（`index.astro` 的 `.award`）：**桌面**用 grid 放右欄、主視覺上方（左欄只放文案，避免太雜）；**手機**用 CSS `order: -1` 排到 Hero 最上面、置中（HTML 順序不動）。兩行：「2026 第一屆 **金源獎**」（金源獎襯線粗體放大最醒目）／「生活健康教育組 年度十強」（整行同一樣式）。**「年度十強」是各組各自的十強，一定要緊跟組別**，不可排成「金源獎 年度十強」（會變成像全體十強）。
  - 關於頁「關於 SubFit App」段落一句話。
  - `BlogPost.astro` CTA 按鈕下方灰色小字（`.cta-award`，樣式在 `global.css`），只有「金源獎」深色粗體。
  - 用詞一律照官方「年度十強」／「入選」，**不可寫成得獎、榮獲、肯定**。
  - 獎座圖用 `src/assets/golden-code-award.webp`（從原圖裁透明邊、縮到 400px）。原圖（2048px）已刪除，要重做就從主辦單位素材重新裁。
  - ⚠️ **試過、被否決的做法（2026-11-21）**：
    - 手機徽章加 ✕ 可關閉並記在 localStorage：使用者不要（關掉就永遠看不到）。
    - 手機徽章移到最上方置中＋彈出動畫，同時把 `.award` 從 `<a>` 改成外層 `<div>` 包 `<a>` 與關閉鈕：使用者電腦上的 pill **全變成方塊**（headless Chrome 截圖重現不出，原因未明），已整個還原（`6327e65`）。之後改徽章**不要動 `<a class="award">` 這層結構**，一次只改一項並讓使用者確認。
- **截圖驗證**：headless Chrome 視窗寬度小於 500px 時排版會失真（右側被切），模擬手機請用 500px 寬；有動畫的頁面加 `--virtual-time-budget=3000`。
- Sitemap 自動產生於 `dist/sitemap-index.xml`，部署後建議提交到 Google Search Console。
- `description` frontmatter 直接對應 `<meta name="description">` 和 OG tag，每篇文章務必填寫。
