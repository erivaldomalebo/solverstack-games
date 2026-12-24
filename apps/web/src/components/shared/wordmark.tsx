import Link from "next/link";

export function Wordmark({ compact = false }: { compact?: boolean }) {
	return (
		<Link
			href="/"
			className="group inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			aria-label="Trilha do Louco — início"
		>
			<span
				aria-hidden="true"
				className="grid size-8 shrink-0 place-items-center rounded-[0.3rem] bg-primary font-display text-lg font-black leading-none text-primary-foreground transition-transform group-hover:-rotate-3"
			>
				0
			</span>
			<span className="flex flex-col leading-none">
				<span className="font-display text-base font-extrabold tracking-tight text-paper sm:text-lg">
					Trilha do Louco
				</span>
				{compact ? null : (
					<span className="mt-1 hidden text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-paper/55 sm:block">
						Solverstack Games
					</span>
				)}
			</span>
		</Link>
	);
}
