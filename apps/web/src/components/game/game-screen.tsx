"use client";

import {
	IconAlertTriangle,
	IconArrowBackUp,
	IconChevronLeft,
} from "@tabler/icons-react";
import type { Puzzle } from "@workspace/contracts";
import { getResult, type MatchResult } from "@workspace/game-core";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { dictionary } from "@/core/game/dictionary";
import { DIFFICULTY_LABEL } from "@/core/game/labels";
import { useMatch } from "@/core/game/use-match";
import { BotRacer } from "./bot-racer";
import { LivesIndicator } from "./lives-indicator";
import { ResultPanel } from "./result-panel";
import { RulesMini } from "./rules-mini";
import { TimerCard } from "./timer-card";
import { WordInput } from "./word-input";
import { WordTiles } from "./word-tiles";
import { WordTrail } from "./word-trail";

interface GameScreenProps {
	puzzle: Puzzle;
	mode: "diario" | "treino";
	dailyNumber?: number;
	dateLabel?: string;
	firstSession?: boolean;
	onFinish?: (result: MatchResult) => void;
	onReplay?: () => void;
	onChangeLevel?: () => void;
}

export function GameScreen({
	puzzle,
	mode,
	dailyNumber,
	dateLabel,
	firstSession = false,
	onFinish,
	onReplay,
	onChangeLevel,
}: GameScreenProps) {
	const {
		match,
		result,
		bot,
		input,
		setInput,
		feedback,
		shakeKey,
		secondsLeft,
		secondsExact,
		canUndo,
		submit,
		undo,
	} = useMatch(puzzle, mode);

	const isPlaying = match.status === "playing";
	const lastWord = match.path[match.path.length - 1] ?? puzzle.start;
	const playerSteps = Math.max(0, match.path.length - 1);
	const tilesWidth =
		puzzle.target.length >= 5 ? "max-w-[22rem]" : "max-w-[19.5rem]";

	const onFinishRef = useRef(onFinish);
	onFinishRef.current = onFinish;
	const notifiedRef = useRef(false);

	useEffect(() => {
		if (match.status === "playing" || notifiedRef.current) return;
		notifiedRef.current = true;
		onFinishRef.current?.(getResult(match));
	}, [match]);

	return (
		<main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-5 sm:px-6 lg:pb-20">
			<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
				<Link
					href="/"
					className="inline-flex items-center gap-1 rounded-md py-1 pl-1 pr-2 text-sm text-paper/65 transition-colors hover:text-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<IconChevronLeft className="size-4" aria-hidden="true" />
					Início
				</Link>
				<div className="flex items-center gap-2">
					{mode === "treino" && onChangeLevel && isPlaying ? (
						<button
							type="button"
							onClick={onChangeLevel}
							className="rounded-md border border-paper/20 px-3 py-1.5 text-xs font-medium text-paper/75 transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							Mudar nível
						</button>
					) : null}
					<span className="rounded-full bg-paper/10 px-3 py-1 text-xs font-semibold text-paper/80">
						{mode === "diario"
							? `Diário #${dailyNumber ?? 1}`
							: `Treino · ${DIFFICULTY_LABEL[puzzle.level]}`}
					</span>
				</div>
			</div>

			<header className="mb-6">
				<p className="eyebrow text-accent">
					{mode === "diario"
						? `${dateLabel ?? "Hoje"} · um par por dia`
						: "Corre contra o Louco"}
				</p>
				<h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
					{mode === "diario"
						? `Diário #${dailyNumber ?? 1}`
						: `Treino ${DIFFICULTY_LABEL[puzzle.level]}`}
				</h1>
			</header>

			<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
				<div>
					<section
						aria-label="Palavra final"
						className="rounded-lg border border-paper/15 bg-card p-4 sm:p-6"
					>
						<div className="flex flex-wrap items-end justify-between gap-4">
							<div className={`w-full ${tilesWidth}`}>
								<p className="eyebrow text-accent">Chegar a</p>
								<WordTiles
									word={dictionary.display(puzzle.target)}
									tone="target"
									className="mt-2"
									label={`Palavra final: ${dictionary.display(puzzle.target)}`}
								/>
							</div>
							<p className="text-sm text-paper/60">
								Mínimo{" "}
								<span className="font-semibold text-paper">
									{puzzle.minSteps} passos
								</span>
							</p>
						</div>
					</section>

					<section aria-labelledby="trilha-atual" className="mt-6">
						<div className="flex items-center justify-between gap-3">
							<h2
								id="trilha-atual"
								className="eyebrow text-paper/60"
							>
								A tua trilha
							</h2>
							<span className="text-xs text-paper/45">
								Início: {dictionary.display(puzzle.start)}
							</span>
						</div>
						<WordTrail
							path={match.path}
							display={dictionary.display}
							isPlaying={isPlaying}
						/>
					</section>

					<div className="mt-6">
						{isPlaying ? (
							<div className="rounded-lg border border-paper/15 bg-card p-4 sm:p-6">
								<WordInput
									currentWord={lastWord}
									input={input}
									onInputChange={setInput}
									onSubmit={submit}
									disabled={!isPlaying}
									shakeKey={shakeKey}
								/>
								<div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-paper/10 pt-4">
									<button
										type="button"
										onClick={undo}
										disabled={!canUndo}
										className="inline-flex h-9 items-center gap-2 rounded-md border border-paper/20 px-3 text-sm font-medium text-paper/80 transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
									>
										<IconArrowBackUp
											className="size-4"
											aria-hidden="true"
										/>
										Desfazer último passo
									</button>
									<p className="text-xs text-paper/45">
										Desfazer não devolve vidas nem pára o
										relógio.
									</p>
								</div>
								<output
									aria-live="polite"
									className="block min-h-6"
								>
									{feedback ? (
										<span className="mt-3 inline-flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
											<IconAlertTriangle
												className="mt-0.5 size-4 shrink-0"
												aria-hidden="true"
											/>
											{feedback.message}
										</span>
									) : null}
								</output>
							</div>
						) : (
							<ResultPanel
								result={result}
								mode={mode}
								dailyNumber={dailyNumber}
								bot={bot}
								firstSession={firstSession}
								onReplay={onReplay}
								onChangeLevel={onChangeLevel}
							/>
						)}
					</div>
				</div>

				<aside
					className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start"
					aria-label="Estado da partida"
				>
					{isPlaying ? (
						<TimerCard
							secondsLeft={secondsLeft}
							secondsExact={secondsExact}
						/>
					) : null}
					<div className="rounded-lg border border-paper/15 bg-card p-4 sm:p-5">
						<p className="eyebrow text-paper/55">Vidas</p>
						<div className="mt-3">
							<LivesIndicator lives={match.lives} />
						</div>
					</div>
					{mode === "treino" && bot ? (
						<BotRacer
							bot={bot}
							minSteps={puzzle.minSteps}
							playerSteps={playerSteps}
						/>
					) : null}
					<RulesMini />
				</aside>
			</div>
		</main>
	);
}
