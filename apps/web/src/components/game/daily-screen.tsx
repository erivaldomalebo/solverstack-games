"use client";

import { IconArrowRight, IconLock } from "@tabler/icons-react";
import type { DailyResult, Puzzle } from "@workspace/contracts";
import { formatLuandaLongDate, luandaDateString } from "@workspace/game-core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getDailyPuzzle } from "@/core/game/puzzles";
import {
	hasCompletedTraining,
	readDailyResult,
	saveDailyResultIfAbsent,
} from "@/core/game/storage";
import { DailyResultCard } from "./daily-result-card";
import { GameScreen } from "./game-screen";

type DailyView =
	| { kind: "loading" }
	| { kind: "gate" }
	| {
			kind: "play";
			date: string;
			dailyNumber: number;
			dateLabel: string;
			puzzle: Puzzle;
	  }
	| {
			kind: "done";
			date: string;
			dailyNumber: number;
			dateLabel: string;
			result: DailyResult;
	  };

function resolveView(): DailyView {
	const date = luandaDateString(Date.now());
	const dateLabel = formatLuandaLongDate(date);

	if (!hasCompletedTraining()) return { kind: "gate" };

	const { dailyNumber, puzzle } = getDailyPuzzle(date);
	const saved = readDailyResult(date);
	if (saved)
		return { kind: "done", date, dailyNumber, dateLabel, result: saved };

	return { kind: "play", date, dailyNumber, dateLabel, puzzle };
}

const PRIMARY_BUTTON =
	"inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60";
const SECONDARY_BUTTON =
	"inline-flex h-11 items-center justify-center gap-2 rounded-md border border-paper/25 px-5 font-semibold text-paper transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60";

export function DailyScreen() {
	const [view, setView] = useState<DailyView>({ kind: "loading" });

	useEffect(() => {
		setView(resolveView());
	}, []);

	if (view.kind === "loading") {
		return (
			<main
				className="mx-auto w-full max-w-2xl flex-1 px-4 py-16 sm:px-6"
				aria-busy="true"
			>
				<p className="eyebrow text-paper/50">A abrir o diário…</p>
			</main>
		);
	}

	if (view.kind === "gate") {
		return (
			<main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
				<div className="rounded-xl border border-accent/40 bg-card p-6 sm:p-8">
					<p className="eyebrow flex items-center gap-2 text-accent">
						<IconLock className="size-4" aria-hidden="true" />
						Diário bloqueado
					</p>
					<h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-paper text-balance sm:text-4xl">
						Primeiro, o treino.
					</h1>
					<p className="mt-4 leading-relaxed text-paper/70">
						No primeiro início de sessão, o treino contra o Louco é
						obrigatório. Termina uma partida de treino para
						desbloquear o par de hoje.
					</p>
					<div className="mt-6 flex flex-wrap gap-3">
						<Link
							href="/treino?primeiro=1"
							className={PRIMARY_BUTTON}
						>
							Fazer o treino
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</Link>
						<Link href="/" className={SECONDARY_BUTTON}>
							Voltar ao início
						</Link>
					</div>
				</div>
			</main>
		);
	}

	if (view.kind === "done") {
		return (
			<>
				<header className="mx-auto w-full max-w-2xl px-4 pb-6 pt-8 sm:px-6">
					<p className="eyebrow text-accent">Desafio diário</p>
					<h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl">
						Diário #{view.dailyNumber}
					</h1>
					<p className="mt-1 text-sm text-paper/60">
						{view.dateLabel}
					</p>
				</header>
				<DailyResultCard
					result={view.result}
					dailyNumber={view.dailyNumber}
					dateLabel={view.dateLabel}
				/>
			</>
		);
	}

	return (
		<GameScreen
			key={view.date}
			puzzle={view.puzzle}
			mode="diario"
			dailyNumber={view.dailyNumber}
			dateLabel={view.dateLabel}
			onFinish={(result) => {
				saveDailyResultIfAbsent({
					date: view.date,
					puzzleId: result.puzzleId,
					status: result.status,
					stepsUsed: result.stepsUsed,
					minSteps: result.minSteps,
					elapsedSeconds: result.elapsedSeconds,
					score: result.score,
					lives: result.lives,
				});
			}}
		/>
	);
}
