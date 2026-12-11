// 結構化資料（schema.org JSON-LD）產生器
// 給 Google 與 AI 引擎（ChatGPT、Perplexity…）讀的機器可讀資訊，集中在這裡維護。
// 頁面用 <JsonLd data={...} /> 輸出，不要在各頁自己手寫 JSON-LD。
import { AWARD, SITE_DESCRIPTION, SITE_TITLE } from '../consts';

export const SITE_URL = 'https://blog.subfit.app';
export const APP_URL = 'https://subfit.app';
export const APP_STORE_URL = 'https://apps.apple.com/tw/app/subfit/id6790284001';
export const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.subfit.app';

// 固定的 @id，讓不同頁面的資料能互相參照同一個實體
const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const APP_ID = `${SITE_URL}/#app`;
const AUTHOR_ID = `${SITE_URL}/about/#author`;

// 入選文字照官方用詞「年度十強」，不可寫成得獎
const AWARD_TEXT = `${AWARD.edition}${AWARD.name} ${AWARD.category} ${AWARD.result}（入選）`;

export function organization() {
	return {
		'@type': 'Organization',
		'@id': ORG_ID,
		name: 'SubFit',
		url: APP_URL,
		logo: `${SITE_URL}/apple-touch-icon.png`,
		description: '個人開發者打造的沉浸式英文聽說訓練工具，把字幕、影音、英文雜誌變成一句一句的課程。',
		sameAs: [APP_STORE_URL, PLAY_URL],
	};
}

// 作者：筆名 Jungle（使用者在科技業使用的名字），SubFit 的開發者
export function author() {
	return {
		'@type': 'Person',
		'@id': AUTHOR_ID,
		name: 'Jungle',
		url: `${SITE_URL}/about/`,
		jobTitle: 'SubFit 開發者',
		worksFor: { '@id': ORG_ID },
	};
}

export function website() {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		name: SITE_TITLE,
		url: `${SITE_URL}/`,
		description: SITE_DESCRIPTION,
		inLanguage: 'zh-TW',
		publisher: { '@id': ORG_ID },
	};
}

// 價格需與 src/pages/pricing.astro 同步
export function softwareApplication() {
	return {
		'@type': 'SoftwareApplication',
		'@id': APP_ID,
		name: 'SubFit',
		url: APP_URL,
		applicationCategory: 'EducationalApplication',
		operatingSystem: 'Web, Android, iOS',
		inLanguage: 'zh-TW',
		description:
			'把字幕檔、影音檔、英文雜誌 QR Code 等教材自動整理成逐句課程，帶你盲聽、跟讀（shadowing）、錄音比對，搭配 AI 講解練英文聽力與口說。',
		publisher: { '@id': ORG_ID },
		author: { '@id': AUTHOR_ID },
		award: AWARD_TEXT,
		offers: [
			{ '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'TWD' },
			{ '@type': 'Offer', name: 'Plus（月訂閱）', price: '49', priceCurrency: 'TWD' },
			{ '@type': 'Offer', name: 'Pro（月訂閱）', price: '99', priceCurrency: 'TWD' },
		],
	};
}

interface BlogPostingInput {
	title: string;
	description: string;
	url: string;
	image: string;
	pubDate: Date;
	updatedDate?: Date;
}

export function blogPosting(p: BlogPostingInput) {
	return {
		'@type': 'BlogPosting',
		headline: p.title,
		description: p.description,
		url: p.url,
		mainEntityOfPage: p.url,
		image: p.image,
		datePublished: p.pubDate.toISOString(),
		dateModified: (p.updatedDate ?? p.pubDate).toISOString(),
		inLanguage: 'zh-TW',
		author: author(),
		publisher: organization(),
		isPartOf: { '@id': WEBSITE_ID },
	};
}

export function breadcrumb(items: { name: string; url: string }[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: item.name,
			item: item.url,
		})),
	};
}

export function faqPage(faqs: { question: string; answer: string }[]) {
	return {
		'@type': 'FAQPage',
		mainEntity: faqs.map((faq) => ({
			'@type': 'Question',
			name: faq.question,
			acceptedAnswer: { '@type': 'Answer', text: faq.answer },
		})),
	};
}
