import Link from "next/link";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export default function NotFound() {
	return (
		<>
			<SiteHeader />
			<main className="mx-auto flex min-h-[60dvh] max-w-2xl flex-col items-start justify-center px-4 py-16 sm:px-6">
				<p className="eyebrow text-accent">
					Erro 404 · Arcano fora do baralho
				</p>
				<h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
					Esta trilha não existe.
				</h1>
				<p className="mt-4 max-w-md leading-relaxed text-paper/70">
					O endereço que seguiste não dá a nenhuma palavra. Volta ao
					início e escolhe o diário ou o treino.
				</p>
				<Link
					href="/"
					className="mt-8 inline-flex h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
				>
					Voltar ao início
				</Link>
			</main>
			<SiteFooter />
		</>
	);
}
