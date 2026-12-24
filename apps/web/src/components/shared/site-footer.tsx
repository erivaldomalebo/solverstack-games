import Link from "next/link";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
	return (
		<footer className="mt-auto border-t border-paper/10">
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<div className="flex flex-col gap-2">
					<Wordmark compact />
					<p className="text-xs leading-relaxed text-paper/55">
						From-To · um jogo da Solverstack Games. Português de
						Angola · 16+.
					</p>
				</div>
				<nav
					aria-label="Navegação do rodapé"
					className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
				>
					<Link
						href="/diario"
						className="text-paper/70 transition-colors hover:text-paper"
					>
						Diário
					</Link>
					<Link
						href="/treino"
						className="text-paper/70 transition-colors hover:text-paper"
					>
						Treino
					</Link>
					<Link
						href="/como-jogar"
						className="text-paper/70 transition-colors hover:text-paper"
					>
						Como jogar
					</Link>
				</nav>
			</div>
		</footer>
	);
}
