const STEPS = [
	{
		number: "01",
		title: "Lê o par",
		text: "Começas numa palavra e tens de chegar a outra. As duas têm o mesmo número de letras.",
	},
	{
		number: "02",
		title: "Troca uma letra",
		text: "Em cada jogada mudas exatamente uma letra, na mesma posição. Acentos e cedilha não contam.",
	},
	{
		number: "03",
		title: "Chega à palavra final",
		text: "Todas as palavras têm de existir no dicionário. Tens cinco vidas e noventa segundos.",
	},
] as const;

export function HowItWorks() {
	return (
		<section
			className="border-t border-paper/10 bg-card/40"
			aria-labelledby="como-funciona-title"
		>
			<div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
				<div className="mb-10 max-w-2xl">
					<p className="eyebrow text-accent">Em três passos</p>
					<h2
						id="como-funciona-title"
						className="mt-2 font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl"
					>
						Uma escada de palavras, letra a letra
					</h2>
				</div>
				<ol className="grid gap-8 md:grid-cols-3 md:gap-10">
					{STEPS.map((step) => (
						<li
							key={step.number}
							className="border-t border-paper/15 pt-5"
						>
							<span className="font-display text-sm font-extrabold tracking-[0.18em] text-accent">
								{step.number}
							</span>
							<h3 className="mt-3 font-display text-xl font-bold text-paper">
								{step.title}
							</h3>
							<p className="mt-2 leading-relaxed text-paper/70">
								{step.text}
							</p>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
