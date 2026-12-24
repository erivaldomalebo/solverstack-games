import type { MetadataRoute } from "next";
import { env } from "@/lib/env.config";

export default function robots(): MetadataRoute.Robots {
	const baseUrl = env.NEXT_PUBLIC_BASE_URL.replace(/\/$/, "");

	return {
		rules: [{ userAgent: "*", allow: "/" }],
		sitemap: `${baseUrl}/sitemap.xml`,
	};
}
