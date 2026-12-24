import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { ArcanaCard } from "@/components/shared/arcana-card";

const FACTS = [
	{ label: "Jogada", value: "1 letra" },
	{ label: "Vidas", value: "5" },
	{ label: "Tempo", value: "90 s" },
	{ label: "Idioma", value: "Português" },
];

export function Hero() {
	return (
		<section className="relative overflow-hidden">
			<div
				aria-hidden="true"
				className="bg-dots pointer-events-none absolute inset-0 opacity-35 [mask-image:linear-gradient(to_bottom,black,transparent_78%)]"
			/>
			<div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-10 lg:pb-24 lg:pt-16">
				<div>
					<p className="eyebrow flex items-center gap-2 text-accent">
						<span
							aria-hidden="true"
							className="h-px w-6 bg-accent"
						/>
						Arcano 0 · O Louco
					</p>
					<h1 className="mt-5 font-display text-[2.65rem] font-extrabold leading-[0.98] tracking-tight text-balance text-paper sm:text-6xl lg:text-7xl">
						De uma palavra à outra,{" "}
						<span className="text-accent">uma letra</span> de cada
						vez.
					</h1>
					<p className="mt-6 max-w-xl text-base leading-relaxed text-paper/75 sm:text-lg">
						Transforma a palavra inicial na palavra final trocando
						só uma letra por jogada. Cinco vidas, noventa segundos e
						uma trilha inteira para atravessar.
					</p>
					<div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
						<Link
							href="/diario"
							className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
						>
							Jogar o diário de hoje
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</Link>
						<Link
							href="/treino"
							className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-paper/30 px-6 font-semibold text-paper transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
						>
							Treinar contra o Louco
						</Link>
					</div>
					<dl className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-sm">
						{FACTS.map((fact) => (
							<div
								key={fact.label}
								className="flex items-baseline gap-2"
							>
								<dt className="text-paper/50">{fact.label}</dt>
								<dd className="font-semibold text-paper">
									{fact.value}
								</dd>
							</div>
						))}
					</dl>
				</div>
				<ArcanaCard />
			</div>
		</section>
	);
}
