import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "@workspace/ui/globals.css";
import { cn } from "@workspace/ui/lib/utils";
import { Providers } from "@/components/shared/providers";
import { env } from "@/lib/env.config";

const displayFont = Bricolage_Grotesque({
	subsets: ["latin", "latin-ext"],
	variable: "--font-display",
	display: "swap",
});

const bodyFont = Instrument_Sans({
	subsets: ["latin", "latin-ext"],
	variable: "--font-body",
	display: "swap",
});

const siteDescription =
	"Jogo de escada de palavras em português: transforma a palavra inicial na final, uma letra de cada vez. Desafio diário, treino contra o computador, cinco vidas e noventa segundos.";

export const metadata: Metadata = {
	metadataBase: new URL(env.NEXT_PUBLIC_BASE_URL),
	title: {
		default: "Trilha do Louco — From-To",
		template: "%s · Trilha do Louco",
	},
	description: siteDescription,
	applicationName: "Trilha do Louco",
	keywords: [
		"trilha do louco",
		"from-to",
		"escada de palavras",
		"jogo de palavras",
		"Angola",
		"português",
	],
	authors: [{ name: "Solverstack Games" }],
	creator: "Solverstack Games",
	manifest: "/manifest.webmanifest",
	icons: {
		icon: [
			{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
			{ url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
		],
		apple: [
			{
				url: "/icons/apple-touch-icon.png",
				sizes: "180x180",
				type: "image/png",
			},
		],
	},
	appleWebApp: {
		capable: true,
		title: "Trilha do Louco",
		statusBarStyle: "black-translucent",
	},
	openGraph: {
		type: "website",
		locale: "pt_AO",
		siteName: "Trilha do Louco",
		title: "Trilha do Louco — From-To",
		description: siteDescription,
		images: [
			{
				url: "/images/og.png",
				width: 1200,
				height: 630,
				alt: "Trilha do Louco — O Louco numa trilha de letras",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "Trilha do Louco — From-To",
		description: siteDescription,
		images: ["/images/og.png"],
	},
};

export const viewport: Viewport = {
	themeColor: "#0b141c",
	colorScheme: "dark",
	width: "device-width",
	initialScale: 1,
	viewportFit: "cover",
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html
			lang="pt-AO"
			className={cn(
				"dark font-sans",
				displayFont.variable,
				bodyFont.variable,
			)}
			suppressHydrationWarning
		>
			<body className="min-h-dvh bg-background text-foreground">
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
