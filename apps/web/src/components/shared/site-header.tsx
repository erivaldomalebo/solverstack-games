import Link from "next/link";
import { Wordmark } from "./wordmark";

const NAV_LINKS = [
	{ href: "/diario", label: "Diário" },
	{ href: "/treino", label: "Treino" },
	{ href: "/como-jogar", label: "Regras" },
] as const;

export function SiteHeader() {
	return (
		<header className="border-b border-paper/10">
			<div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
				<Wordmark />
				<nav
					aria-label="Navegação principal"
					className="flex items-center gap-0.5 sm:gap-2"
				>
					{NAV_LINKS.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className="rounded-md px-2 py-2 text-[0.82rem] font-medium text-paper/75 transition-colors hover:bg-paper/10 hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-3 sm:text-sm"
						>
							{link.label}
						</Link>
					))}
				</nav>
			</div>
		</header>
	);
}
