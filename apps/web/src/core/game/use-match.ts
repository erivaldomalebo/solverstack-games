"use client";

import type { Puzzle } from "@workspace/contracts";
import {
	type BotState,
	checkTimeout,
	createBot,
	createMatch,
	getResult,
	type MatchResult,
	type MatchState,
	secondsLeftCeil,
	secondsRemaining,
	submitMove,
	tickBot,
	undoLastMove,
} from "@workspace/game-core";
import { useCallback, useEffect, useMemo, useState } from "react";
import { dictionary, getGraph } from "./dictionary";

export interface GameFeedback {
	tone: "error" | "success";
	message: string;
}

export interface UseMatchResult {
	match: MatchState;
	result: MatchResult;
	bot: BotState | null;
	input: string;
	setInput: (value: string) => void;
	feedback: GameFeedback | null;
	shakeKey: number;
	secondsLeft: number;
	secondsExact: number;
	canUndo: boolean;
	submit: () => void;
	undo: () => void;
}

export function useMatch(
	puzzle: Puzzle,
	mode: "diario" | "treino",
): UseMatchResult {
	const [match, setMatch] = useState<MatchState>(() =>
		createMatch(puzzle, Date.now()),
	);
	const [bot, setBot] = useState<BotState | null>(() =>
		mode === "treino" ? createBot(puzzle, puzzle.level, Date.now()) : null,
	);
	const [now, setNow] = useState<number>(() => Date.now());
	const [input, setInput] = useState("");
	const [feedback, setFeedback] = useState<GameFeedback | null>(null);
	const [shakeKey, setShakeKey] = useState(0);

	const status = match.status;

	useEffect(() => {
		if (status !== "playing") return;

		const tick = () => {
			const current = Date.now();
			setNow(current);
			setMatch((previous) =>
				previous.status === "playing"
					? checkTimeout(previous, current)
					: previous,
			);
			setBot((previous) =>
				previous && previous.status === "racing"
					? tickBot(previous, puzzle, getGraph(), current)
					: previous,
			);
		};

		tick();
		const timer = window.setInterval(tick, 200);
		return () => window.clearInterval(timer);
	}, [status, puzzle]);

	const submit = useCallback(() => {
		const current = Date.now();
		setNow(current);
		const outcome = submitMove(match, input, dictionary, current);
		setMatch(outcome.state);

		if (outcome.accepted) {
			setInput("");
			setFeedback(null);
			return;
		}

		switch (outcome.reason) {
			case "INVALID_WORD":
				setInput("");
				setFeedback({
					tone: "error",
					message: `«${outcome.normalized}» não está no dicionário. Perdeste uma vida.`,
				});
				setShakeKey((key) => key + 1);
				break;
			case "REPEATED_WORD":
				setFeedback({
					tone: "error",
					message: "Essa palavra já está na tua trilha.",
				});
				setShakeKey((key) => key + 1);
				break;
			case "NOT_ONE_LETTER":
				setFeedback({
					tone: "error",
					message: "Muda exatamente uma letra, mantendo o tamanho.",
				});
				setShakeKey((key) => key + 1);
				break;
			case "TIME_UP":
				setFeedback({ tone: "error", message: "O tempo acabou." });
				break;
			default:
				break;
		}
	}, [match, input]);

	const undo = useCallback(() => {
		const current = Date.now();
		setNow(current);
		setMatch((previous) => undoLastMove(checkTimeout(previous, current)));
		setInput("");
		setFeedback(null);
	}, []);

	const result = useMemo(() => getResult(match), [match]);
	const secondsExact = secondsRemaining(match, now);
	const secondsLeft = secondsLeftCeil(match, now);

	return {
		match,
		result,
		bot,
		input,
		setInput,
		feedback,
		shakeKey,
		secondsLeft,
		secondsExact,
		canUndo: match.status === "playing" && match.path.length > 1,
		submit,
		undo,
	};
}
