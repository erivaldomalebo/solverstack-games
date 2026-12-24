import { z } from "zod";

function resolveBaseUrl(): string {
	if (process.env.NEXT_PUBLIC_BASE_URL)
		return process.env.NEXT_PUBLIC_BASE_URL;
	if (process.env.VERCEL_PROJECT_PRODUCTION_URL)
		return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
	if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
	return "http://localhost:3000";
}

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	NEXT_PUBLIC_BASE_URL: z.url(
		"A variável NEXT_PUBLIC_BASE_URL deve ser uma URL válida.",
	),
});

const parsed = envSchema.safeParse({
	NODE_ENV: process.env.NODE_ENV,
	NEXT_PUBLIC_BASE_URL: resolveBaseUrl(),
});

if (!parsed.success) {
	console.error(
		"Variáveis de ambiente inválidas:",
		z.prettifyError(parsed.error),
	);
	throw new Error("Falha na validação das variáveis de ambiente.");
}

export const env = parsed.data;
