import type { Metadata } from "next";
import { PracticeScreen } from "@/components/game/practice-screen";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export const metadata: Metadata = {
	title: "Treino contra o Louco",
	description:
		"Treina a Trilha do Louco com pares aleatórios. Três níveis: o computador segue o caminho mais curto, com atraso e desvios.",
};

export default async function PracticePage({
	searchParams,
}: {
	searchParams: Promise<{ primeiro?: string }>;
}) {
	const params = await searchParams;

	return (
		<div className="flex min-h-dvh flex-col">
			<SiteHeader />
			<PracticeScreen firstSession={params.primeiro === "1"} />
			<SiteFooter />
		</div>
	);
}
