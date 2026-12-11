// 產生 /llms.txt：給 AI 引擎看的網站導覽（https://llmstxt.org）
// 文章清單從內容集合自動讀取，新增文章不需手動維護
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { APP_STORE_URL, APP_URL, PLAY_URL, SITE_URL } from '../data/schema';

export const GET: APIRoute = async () => {
	const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);

	const postLines = posts.map(
		(post) => `- [${post.data.title}](${SITE_URL}/blog/${post.id}/): ${post.data.description}`,
	);

	const body = `# ${SITE_TITLE}

> ${SITE_DESCRIPTION}SubFit Blog 是英文聽說訓練工具 SubFit 的官方部落格，以繁體中文撰寫，主題是精聽、影子跟讀（shadowing）、100LS 等英文聽力與口說練習方法。

SubFit 由個人開發者打造：把字幕檔、影音檔（含 Podcast、BBC 6 Minute English）、英文雜誌 QR Code 等教材自動整理成一句一句的課程，帶使用者盲聽、跟讀、錄音比對，並搭配 AI 講解。支援網頁版、Android、iOS。

## 文章

${postLines.join('\n')}

## 關於 SubFit

- [SubFit App](${APP_URL}): 主程式，瀏覽器直接使用
- [常見問題](${SITE_URL}/faq/): SubFit 功能、100LS、SRT 字幕匯入、費用等問答
- [價格方案](${SITE_URL}/pricing/): Free / Plus / Pro 方案內容
- [更新紀錄](${SITE_URL}/changelog/): App 功能更新歷史
- [關於](${SITE_URL}/about/): 部落格與 App 介紹

## Optional

- [App Store](${APP_STORE_URL})
- [Google Play](${PLAY_URL})
- [RSS](${SITE_URL}/rss.xml)
`;

	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
