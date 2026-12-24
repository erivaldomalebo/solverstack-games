import { type BotState, botSteps } from "@workspace/game-core";
import { cn } from "@workspace/ui/lib/utils";
import { DIFFICULTY_LABEL } from "@/core/game/labels";

interface BotRacerProps {
	bot: BotState;
	minSteps: number;
	playerSteps: number;
}

function RaceRow({
	label,
	steps,
	progress,
	tone,
}: {
	label: string;
	steps: number;
	progress: number;
	tone: "accent" | "primary";
}) {
	return (
		<div>
			<div className="flex items-baseline justify-between gap-2 text-sm">
				<span className="font-medium text-paper/80">{label}</span>
				<span className="font-display text-base font-extrabold tabular-nums text-paper">
					{steps}{" "}
					<span className="font-sans text-xs font-medium text-paper/55">
						{steps === 1 ? "passo" : "passos"}
					</span>
				</span>
			</div>
			<div
				className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper/10"
				aria-hidden="true"
			>
				<div
					className={cn(
						"h-full rounded-full transition-[width] duration-500 ease-out",
						tone === "accent" ? "bg-accent" : "bg-primary",
					)}
					style={{
						width: `${Math.max(0, Math.min(100, progress))}%`,
					}}
				/>
			</div>
		</div>
	);
}

export function BotRacer({ bot, minSteps, playerSteps }: BotRacerProps) {
	const steps = botSteps(bot);
	const botProgress = (steps / minSteps) * 100;
	const playerProgress = (playerSteps / minSteps) * 100;
	const botSeconds =
		bot.finishedAt !== null
			? Math.round((bot.finishedAt - bot.startedAt) / 1000)
			: null;

	return (
		<div className="rounded-lg border border-paper/15 bg-card p-4 sm:p-5">
			<div className="flex items-center justify-between gap-2">
				<p className="eyebrow text-primary">O Louco</p>
				<span className="text-xs text-paper/55">
					{DIFFICULTY_LABEL[bot.difficulty]}
				</span>
			</div>
			<div className="mt-4 flex flex-col gap-3">
				<RaceRow
					label="Tu"
					steps={playerSteps}
					progress={playerProgress}
					tone="accent"
				/>
				<RaceRow
					label="O Louco"
					steps={steps}
					progress={botProgress}
					tone="primary"
				/>
			</div>
			<output className="mt-3 block text-xs leading-relaxed text-paper/55">
				{bot.status === "solved" && botSeconds !== null
					? `Chegou em ${steps} passos · ${botSeconds} s.`
					: "A caminho… só vês os passos do adversário."}
			</output>
		</div>
	);
}
