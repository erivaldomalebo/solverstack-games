import { ROUND_SECONDS } from "@workspace/game-core";
import { cn } from "@workspace/ui/lib/utils";

interface TimerCardProps {
	secondsLeft: number;
	secondsExact: number;
}

export function TimerCard({ secondsLeft, secondsExact }: TimerCardProps) {
	const percent = Math.max(
		0,
		Math.min(100, (secondsExact / ROUND_SECONDS) * 100),
	);
	const isLow = secondsLeft <= 15;

	return (
		<div className="rounded-lg border border-paper/15 bg-card p-4 sm:p-5">
			<div className="flex items-baseline justify-between gap-2">
				<span className="eyebrow text-paper/55">Tempo</span>
				<span
					className={cn(
						"font-display text-3xl font-extrabold tabular-nums leading-none",
						isLow ? "text-primary" : "text-paper",
					)}
				>
					{secondsLeft}
					<span className="ml-1 font-sans text-sm font-medium text-paper/55">
						s
					</span>
				</span>
			</div>
			<div
				className="mt-3 h-2 overflow-hidden rounded-full bg-paper/10"
				role="progressbar"
				aria-label="Tempo restante"
				aria-valuemin={0}
				aria-valuemax={ROUND_SECONDS}
				aria-valuenow={secondsLeft}
			>
				<div
					className={cn(
						"h-full rounded-full transition-[width] duration-200 ease-linear",
						isLow ? "bg-primary" : "bg-accent",
					)}
					style={{ width: `${percent}%` }}
				/>
			</div>
			<p className="mt-2 text-xs text-paper/50">
				Rodada de {ROUND_SECONDS} s
			</p>
		</div>
	);
}
