import Image from "next/image";

export function ArcanaCard() {
	return (
		<figure className="relative mx-auto w-full max-w-[21rem]">
			<div className="bg-hatch rounded-[1.1rem] border border-accent/35 p-2.5 shadow-[0_36px_70px_-28px_rgba(0,0,0,0.85)] sm:p-3">
				<div className="relative aspect-[4/5] overflow-hidden rounded-[0.7rem] border border-accent/25 bg-card">
					<Image
						src="/images/o-louco.png"
						alt="O Louco, arcano 0, caminha por uma trilha de lajes em direção ao sol, com a baía de Luanda ao fundo."
						fill
						priority
						sizes="(min-width: 1024px) 21rem, 85vw"
						className="object-cover"
					/>
					<div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4">
						<span className="font-display text-3xl font-extrabold leading-none text-paper drop-shadow-[0_2px_0_rgba(0,0,0,0.55)]">
							0
						</span>
						<span className="eyebrow pt-1 text-paper drop-shadow-[0_2px_0_rgba(0,0,0,0.55)]">
							O Louco
						</span>
					</div>
				</div>
				<figcaption className="flex items-center justify-between px-2 pb-1 pt-3">
					<span className="eyebrow text-accent">Arcano maior</span>
					<span className="text-xs text-paper/60">
						From-To · Angola
					</span>
				</figcaption>
			</div>
			<div
				aria-hidden="true"
				className="absolute -bottom-5 left-1/2 h-px w-3/4 -translate-x-1/2 bg-accent/35"
			/>
		</figure>
	);
}
