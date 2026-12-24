import type { Metadata } from "next";
import { DailyScreen } from "@/components/game/daily-screen";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export const metadata: Metadata = {
	title: "Desafio diário",
	description:
		"O par de hoje da Trilha do Louco: um par por dia, igual para todos, que muda às 00:00 de Luanda. Só o primeiro resultado conta.",
};

export default function DailyPage() {
	return (
		<div className="flex min-h-dvh flex-col">
			<SiteHeader />
			<DailyScreen />
			<SiteFooter />
		</div>
	);
}
