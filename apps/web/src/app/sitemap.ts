import type { MetadataRoute } from "next";
import { env } from "@/lib/env.config";

export default function sitemap(): MetadataRoute.Sitemap {
	const baseUrl = env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "");
	const now = new Date();

	return [
		{
			url: `${baseUrl}/`,
			lastModified: now,
			changeFrequency: "daily",
			priority: 1,
		},
		{
			url: `${baseUrl}/diario`,
			lastModified: now,
			changeFrequency: "daily",
			priority: 0.9,
		},
		{
			url: `${baseUrl}/treino`,
			lastModified: now,
			changeFrequency: "monthly",
			priority: 0.7,
		},
		{
			url: `${baseUrl}/como-jogar`,
			lastModified: now,
			changeFrequency: "monthly",
			priority: 0.6,
		},
	];
}
