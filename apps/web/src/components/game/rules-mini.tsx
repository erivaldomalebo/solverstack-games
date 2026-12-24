const TIPS = [
	"Muda exatamente uma letra, na mesma posição.",
	"Acentos e cedilha não contam: ÁGUA é AGUA.",
	"Palavra fora do dicionário custa uma vida.",
	"Palavra repetida ou com duas letras trocadas não custa vida.",
];

export function RulesMini() {
	return (
		<div className="rounded-lg border border-paper/15 bg-card/60 p-4 sm:p-5">
			<p className="eyebrow text-paper/55">Lembretes</p>
			<ul className="mt-3 flex flex-col gap-2 text-xs leading-relaxed text-paper/65">
				{TIPS.map((tip) => (
					<li key={tip} className="flex gap-2">
						<span
							aria-hidden="true"
							className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent"
						/>
						{tip}
					</li>
				))}
			</ul>
		</div>
	);
}
