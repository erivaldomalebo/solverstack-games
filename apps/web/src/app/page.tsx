import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { ModeCards } from "@/components/home/mode-cards";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export default function HomePage() {
	return (
		<div className="flex min-h-dvh flex-col">
			<SiteHeader />
			<main className="flex-1">
				<Hero />
				<ModeCards />
				<HowItWorks />
			</main>
			<SiteFooter />
		</div>
	);
}
