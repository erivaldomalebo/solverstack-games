"use client";

import { IconArrowRight } from "@tabler/icons-react";
import {
	type BotState,
	botSteps,
	type MatchResult,
} from "@workspace/game-core";
import Link from "next/link";
import { ResultSummary } from "./result-summary";
import { ShareButton } from "./share-button";

interface ResultPanelProps {
	result: MatchResult;
	mode: "diario" | "treino";
	dailyNumber?: number;
	bot?: BotState | null;
	firstSession?: boolean;
	onReplay?: () => void;
	onChangeLevel?: () => void;
}

function botVerdict(bot: BotState, result: MatchResult): string {
	const botTime =
		bot.status === "solved" && bot.finishedAt !== null
			? (bot.finishedAt - bot.startedAt) / 1000
			: null;

	if (result.solved) {
		if (botTime === null) return "Chegaste antes do Louco.";
		const diff = Math.abs(botTime - result.elapsedSeconds);
		if (diff < 1) return "Chegaste ao mesmo tempo que o Louco.";
		return botTime < result.elapsedSeconds
			? `O Louco chegou ${Math.round(diff)} s antes de ti.`
			: `Chegaste ${Math.round(diff)} s antes do Louco.`;
	}

	if (botTime === null) return "O Louco ainda estava a caminho.";
	return `O Louco chegou em ${botSteps(bot)} passos · ${Math.round(botTime)} s.`;
}

const PRIMARY_BUTTON =
	"inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-paper-foreground/30";
const SECONDARY_BUTTON =
	"inline-flex h-11 items-center justify-center gap-2 rounded-md border border-paper-foreground/25 px-5 font-semibold text-paper-foreground transition-colors hover:bg-paper-foreground/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-paper-foreground/30";

export function ResultPanel({
	result,
	mode,
	dailyNumber,
	bot,
	firstSession = false,
	onReplay,
	onChangeLevel,
}: ResultPanelProps) {
	const verdict = mode === "treino" && bot ? botVerdict(bot, result) : null;

	return (
		<section
			aria-label="Resultado da partida"
			className="animate-pop rounded-xl bg-paper p-5 text-paper-foreground sm:p-7"
		>
			<div className="flex flex-wrap items-start justify-between gap-2">
				<p className="eyebrow pt-0.5 text-paper-foreground/55">
					{mode === "diario"
						? `Diário #${dailyNumber ?? 1}`
						: "Resultado do treino"}
				</p>
				{verdict ? (
					<p className="text-xs font-medium text-paper-foreground/70">
						{verdict}
					</p>
				) : null}
			</div>

			<div className="mt-3">
				<ResultSummary result={result} />
			</div>

			<div className="mt-6 flex flex-wrap items-center gap-3">
				{mode === "diario" && dailyNumber ? (
					<ShareButton
						input={{
							dailyNumber,
							status: result.status,
							stepsUsed: result.stepsUsed,
							minSteps: result.minSteps,
							elapsedSeconds: result.elapsedSeconds,
							score: result.score,
						}}
					/>
				) : null}

				{mode === "treino" && firstSession ? (
					<>
						<Link href="/diario" className={PRIMARY_BUTTON}>
							Ir para o desafio diário
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</Link>
						{onReplay ? (
							<button
								type="button"
								onClick={onReplay}
								className={SECONDARY_BUTTON}
							>
								Jogar outro par
							</button>
						) : null}
					</>
				) : null}

				{mode === "treino" && !firstSession ? (
					<>
						{onReplay ? (
							<button
								type="button"
								onClick={onReplay}
								className={PRIMARY_BUTTON}
							>
								Jogar outro par
							</button>
						) : null}
						{onChangeLevel ? (
							<button
								type="button"
								onClick={onChangeLevel}
								className={SECONDARY_BUTTON}
							>
								Mudar nível
							</button>
						) : null}
					</>
				) : null}

				{mode === "diario" ? (
					<Link href="/" className={SECONDARY_BUTTON}>
						Voltar ao início
					</Link>
				) : null}
			</div>
		</section>
	);
}
