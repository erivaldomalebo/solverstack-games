import type { Metadata } from "next";
import Link from "next/link";
import { WordTiles } from "@/components/game/word-tiles";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export const metadata: Metadata = {
	title: "Como jogar",
	description:
		"Regras da Trilha do Louco: uma letra por jogada, cinco vidas, noventa segundos e um dicionário em português.",
};

const EXAMPLE = [
	{ word: "PATO", changed: null, label: "Palavra inicial" },
	{ word: "PATA", changed: 3, label: "Passo 1 · muda o O em A" },
	{ word: "GATA", changed: 0, label: "Passo 2 · muda o P em G" },
	{ word: "GATO", changed: 3, label: "Passo 3 · muda o A em O" },
] as const;

const RULES = [
	{
		title: "Uma letra por jogada",
		text: "Cada jogada muda exatamente uma letra, na mesma posição. O tamanho da palavra nunca muda.",
	},
	{
		title: "Palavras que existem",
		text: "Todas as palavras têm de existir no dicionário em português. Sem gírias, nomes próprios, siglas ou abreviaturas.",
	},
	{
		title: "Acentos não contam",
		text: "Os acentos são ignorados e o Ç vale como C. Podes escrever água ou agua.",
	},
	{
		title: "Sem repetir",
		text: "Uma palavra não pode aparecer duas vezes na mesma trilha.",
	},
	{
		title: "Cinco vidas",
		text: "Cada palavra que não existe no dicionário custa uma vida. Quando as vidas chegam a zero, a partida termina como derrota.",
	},
	{
		title: "Rejeitada sem custo",
		text: "Palavra repetida, ou com zero ou várias letras trocadas, é rejeitada sem perder vida.",
	},
	{
		title: "Desfazer",
		text: "Podes desfazer o último passo. O passo desfeito deixa de contar, mas as vidas não voltam e o relógio não pára.",
	},
] as const;

export default function HowToPlayPage() {
	return (
		<div className="flex min-h-dvh flex-col">
			<SiteHeader />
			<main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-20 pt-8 sm:px-6 lg:pt-12">
				<p className="eyebrow text-accent">Manual do jogador</p>
				<h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-paper text-balance sm:text-5xl">
					Como jogar
				</h1>
				<p className="mt-4 text-lg leading-relaxed text-paper/75">
					O objetivo é simples: transformar a palavra inicial na
					palavra final, trocando só uma letra de cada vez, até formar
					uma escada de palavras.
				</p>

				<section
					className="mt-10 rounded-xl border border-paper/15 bg-card p-5 sm:p-7"
					aria-labelledby="exemplo-title"
				>
					<h2 id="exemplo-title" className="eyebrow text-accent">
						Um exemplo
					</h2>
					<p className="mt-2 text-sm text-paper/65">
						De{" "}
						<span className="font-semibold text-paper">PATO</span> a{" "}
						<span className="font-semibold text-paper">GATO</span>{" "}
						em três passos. A letra mudada em cada passo fica
						destacada a ouro.
					</p>
					<ol className="mt-5 flex flex-col gap-3">
						{EXAMPLE.map((step) => (
							<li
								key={step.word}
								className="grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)] items-center gap-4"
							>
								<WordTiles
									word={step.word}
									changedIndex={step.changed}
								/>
								<span className="text-xs text-paper/60 sm:text-sm">
									{step.label}
								</span>
							</li>
						))}
					</ol>
				</section>

				<section className="mt-12" aria-labelledby="regras-title">
					<h2
						id="regras-title"
						className="font-display text-2xl font-extrabold tracking-tight text-paper sm:text-3xl"
					>
						As regras
					</h2>
					<dl className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
						{RULES.map((rule) => (
							<div
								key={rule.title}
								className="border-t border-paper/15 pt-4"
							>
								<dt className="font-display text-lg font-bold text-paper">
									{rule.title}
								</dt>
								<dd className="mt-1.5 text-sm leading-relaxed text-paper/70">
									{rule.text}
								</dd>
							</div>
						))}
					</dl>
				</section>

				<section className="mt-12" aria-labelledby="pontuacao-title">
					<h2
						id="pontuacao-title"
						className="font-display text-2xl font-extrabold tracking-tight text-paper sm:text-3xl"
					>
						Pontuação
					</h2>
					<div className="mt-5 overflow-x-auto rounded-lg border border-paper/15 bg-card px-4 py-3">
						<code className="whitespace-nowrap font-display text-sm font-semibold text-accent sm:text-base">
							pontos = 100 × (passos mínimos ÷ passos usados) + 20
							× (segundos restantes ÷ 90)
						</code>
					</div>
					<ul className="mt-4 flex flex-col gap-2 text-sm leading-relaxed text-paper/70">
						<li>
							Só há pontos para quem chega à palavra final, dentro
							dos 90 segundos e com pelo menos uma vida.
						</li>
						<li>
							Os passos mínimos são calculados no dicionário
							completo aceite, para que um atalho com uma palavra
							rara não dê mais de 100 pontos de base.
						</li>
						<li>
							O resultado é arredondado a duas casas decimais.
						</li>
					</ul>
				</section>

				<section
					className="mt-12 grid gap-4 sm:grid-cols-2"
					aria-label="Modos de jogo"
				>
					<div className="rounded-xl border border-paper/15 bg-card p-5 sm:p-6">
						<h2 className="font-display text-xl font-bold text-paper">
							Desafio diário
						</h2>
						<p className="mt-2 text-sm leading-relaxed text-paper/70">
							Todos recebem o mesmo par. Muda às 00:00 de Luanda
							(UTC+1) e só o primeiro resultado conta. A partilha
							mostra os passos e o tempo, nunca as palavras.
						</p>
					</div>
					<div className="rounded-xl border border-paper/15 bg-card p-5 sm:p-6">
						<h2 className="font-display text-xl font-bold text-paper">
							Treino contra o Louco
						</h2>
						<p className="mt-2 text-sm leading-relaxed text-paper/70">
							O computador segue o caminho mais curto, com atraso
							e taxa de desvio que dependem do nível. Vês apenas
							quantos passos já deu. O primeiro treino é
							obrigatório antes de abrir o diário.
						</p>
					</div>
				</section>

				<div className="mt-12 flex flex-wrap gap-3">
					<Link
						href="/diario"
						className="inline-flex h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
					>
						Jogar o diário
					</Link>
					<Link
						href="/treino"
						className="inline-flex h-11 items-center rounded-md border border-paper/25 px-5 font-semibold text-paper transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
					>
						Treinar
					</Link>
				</div>
			</main>
			<SiteFooter />
		</div>
	);
}
