import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.optional(image()),
			// AEO：標題下「重點摘要」框，2–3 句直接回答標題的問題（AI 引擎最常擷取開頭段落）
			summary: z.string().optional(),
			// AEO：文末「常見問題」區塊，同時輸出 FAQPage 結構化資料
			faqs: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
			// 設為 true 即隱藏文章（不產生頁面、不列入列表/RSS/sitemap）
			draft: z.boolean().optional(),
		}),
});

export const collections = { blog };
