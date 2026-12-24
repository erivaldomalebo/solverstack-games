"use client";

import { IconArrowRight } from "@tabler/icons-react";
import {
	DIFFICULTIES,
	type Difficulty,
	type Puzzle,
} from "@workspace/contracts";
import { useState } from "react";
import {
	BOT_DEVIATION_COPY,
	DIFFICULTY_HINT,
	DIFFICULTY_LABEL,
} from "@/core/game/labels";
import { pickPracticePuzzle, puzzleCounts } from "@/core/game/puzzles";
import {
	hasCompletedTraining,
	markTrainingCompleted,
} from "@/core/game/storage";
import { GameScreen } from "./game-screen";

export function PracticeScreen({ firstSession }: { firstSession: boolean }) {
	const [level, setLevel] = useState<Difficulty | null>(null);
	const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
	const [round, setRound] = useState(0);
	const [trainingDone, setTrainingDone] = useState(false);

	const start = (nextLevel: Difficulty, excludeId?: string) => {
		setLevel(nextLevel);
		setPuzzle(pickPracticePuzzle(nextLevel, excludeId));
		setRound((value) => value + 1);
	};

	if (level && puzzle) {
		return (
			<GameScreen
				key={`${puzzle.id}-${round}`}
				puzzle={puzzle}
				mode="treino"
				firstSession={firstSession && !trainingDone}
				onFinish={() => {
					if (!hasCompletedTraining()) markTrainingCompleted();
					setTrainingDone(true);
				}}
				onReplay={() => start(level, puzzle.id)}
				onChangeLevel={() => {
					setPuzzle(null);
					setLevel(null);
				}}
			/>
		);
	}

	const showTrainingBanner = firstSession && !trainingDone;

	return (
		<main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
			<header className="max-w-2xl">
				<p className="eyebrow text-accent">Modo treino</p>
				<h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-paper text-balance sm:text-5xl">
					Corre contra o Louco
				</h1>
				<p className="mt-4 leading-relaxed text-paper/70">
					Escolhe o nível. O computador segue o caminho mais curto a
					partir do dicionário, com um atraso e uma taxa de desvio
					próprios. Só vês o número de passos dele — nunca as
					palavras.
				</p>
			</header>

			{showTrainingBanner ? (
				<div className="mt-6 rounded-lg border border-accent/40 bg-accent/10 px-4 py-3 text-sm leading-relaxed text-paper">
					<span className="font-semibold">
						Primeiro treino obrigatório.
					</span>{" "}
					Depois de terminares uma partida de treino, o desafio diário
					fica disponível.
				</div>
			) : null}

			<div className="mt-8 grid gap-4 md:grid-cols-3">
				{DIFFICULTIES.map((option) => (
					<button
						key={option}
						type="button"
						onClick={() => start(option)}
						className="group flex flex-col items-start rounded-xl border border-paper/15 bg-card p-6 text-left transition-colors hover:border-accent/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
					>
						<span className="eyebrow text-accent">
							{DIFFICULTY_HINT[option]}
						</span>
						<span className="mt-2 font-display text-2xl font-extrabold text-paper">
							{DIFFICULTY_LABEL[option]}
						</span>
						<span className="mt-3 text-sm leading-relaxed text-paper/65">
							O Louco {BOT_DEVIATION_COPY[option]}.
						</span>
						<span className="mt-4 text-xs text-paper/45">
							{puzzleCounts[option]} pares no banco
						</span>
						<span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-paper group-hover:text-accent">
							Jogar
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</span>
					</button>
				))}
			</div>
		</main>
	);
}
