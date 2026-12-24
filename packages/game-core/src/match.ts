import type { ErrorCode, MatchStatus, Puzzle } from "@workspace/contracts";
import { MAX_LIVES, ROUND_SECONDS } from "./constants";
import { changedPosition, isPlayableWord, normalize } from "./normalize";
import { calculateScore } from "./score";

export interface WordLookup {
	has(word: string): boolean;
	display(word: string): string;
}

export interface MatchState {
	puzzle: Puzzle;
	path: string[];
	lives: number;
	status: MatchStatus;
	startedAt: number;
	finishedAt: number | null;
	lastChange: number | null;
	lastRejection: ErrorCode | null;
}

export interface MoveOutcome {
	state: MatchState;
	accepted: boolean;
	reason: ErrorCode | null;
	lifeLost: boolean;
	solved: boolean;
	changedPosition: number | null;
	normalized: string;
}

export interface MatchResult {
	puzzleId: string;
	status: MatchStatus;
	solved: boolean;
	stepsUsed: number;
	minSteps: number;
	elapsedSeconds: number;
	secondsRemaining: number;
	score: number;
	lives: number;
	path: string[];
}

export function createMatch(puzzle: Puzzle, now: number): MatchState {
	return {
		puzzle,
		path: [puzzle.start],
		lives: MAX_LIVES,
		status: "playing",
		startedAt: now,
		finishedAt: null,
		lastChange: null,
		lastRejection: null,
	};
}

export function matchDeadline(state: MatchState): number {
	return state.startedAt + ROUND_SECONDS * 1000;
}

export function secondsRemaining(state: MatchState, now: number): number {
	return Math.max(0, (matchDeadline(state) - now) / 1000);
}

export function secondsLeftCeil(state: MatchState, now: number): number {
	return Math.ceil(secondsRemaining(state, now));
}

export function stepsUsed(state: MatchState): number {
	return Math.max(0, state.path.length - 1);
}

export function checkTimeout(state: MatchState, now: number): MatchState {
	if (state.status !== "playing" || now < matchDeadline(state)) return state;
	return { ...state, status: "timeout", finishedAt: matchDeadline(state) };
}

function rejection(
	state: MatchState,
	reason: ErrorCode,
	normalized: string,
): MoveOutcome {
	return {
		state: { ...state, lastRejection: reason },
		accepted: false,
		reason,
		lifeLost: false,
		solved: false,
		changedPosition: null,
		normalized,
	};
}

export function submitMove(
	state: MatchState,
	rawInput: string,
	dictionary: WordLookup,
	now: number,
): MoveOutcome {
	const normalized = normalize(rawInput);

	if (state.status !== "playing")
		return rejection(state, "GAME_OVER", normalized);

	const timedOut = checkTimeout(state, now);
	if (timedOut.status !== "playing") {
		return {
			state: timedOut,
			accepted: false,
			reason: "TIME_UP",
			lifeLost: false,
			solved: false,
			changedPosition: null,
			normalized,
		};
	}

	const current = state.path[state.path.length - 1];
	if (current === undefined || !isPlayableWord(normalized))
		return rejection(state, "NOT_ONE_LETTER", normalized);

	const position = changedPosition(current, normalized);
	if (position === null)
		return rejection(state, "NOT_ONE_LETTER", normalized);
	if (state.path.includes(normalized))
		return rejection(state, "REPEATED_WORD", normalized);

	if (!dictionary.has(normalized)) {
		const lives = state.lives - 1;
		const eliminated = lives <= 0;
		return {
			state: {
				...state,
				lives,
				status: eliminated ? "eliminated" : "playing",
				finishedAt: eliminated ? now : null,
				lastRejection: "INVALID_WORD",
				lastChange: null,
			},
			accepted: false,
			reason: "INVALID_WORD",
			lifeLost: true,
			solved: false,
			changedPosition: position,
			normalized,
		};
	}

	const solved = normalized === state.puzzle.target;
	return {
		state: {
			...state,
			path: [...state.path, normalized],
			status: solved ? "solved" : "playing",
			finishedAt: solved ? now : null,
			lastChange: position,
			lastRejection: null,
		},
		accepted: true,
		reason: null,
		lifeLost: false,
		solved,
		changedPosition: position,
		normalized,
	};
}

export function undoLastMove(state: MatchState): MatchState {
	if (state.status !== "playing" || state.path.length <= 1) return state;

	const path = state.path.slice(0, -1);
	const previous = path[path.length - 2];
	const last = path[path.length - 1];
	const lastChange =
		previous !== undefined && last !== undefined
			? changedPosition(previous, last)
			: null;

	return { ...state, path, lastChange, lastRejection: null };
}

export function getResult(state: MatchState): MatchResult {
	const solved = state.status === "solved";
	const finishedAt = state.finishedAt ?? state.startedAt;
	const elapsedSeconds = Math.max(0, (finishedAt - state.startedAt) / 1000);
	const remaining = solved ? Math.max(0, ROUND_SECONDS - elapsedSeconds) : 0;
	const steps = stepsUsed(state);
	const score = solved
		? calculateScore({
				minSteps: state.puzzle.minSteps,
				stepsUsed: steps,
				secondsRemaining: remaining,
			})
		: 0;

	return {
		puzzleId: state.puzzle.id,
		status: state.status,
		solved,
		stepsUsed: steps,
		minSteps: state.puzzle.minSteps,
		elapsedSeconds,
		secondsRemaining: remaining,
		score,
		lives: state.lives,
		path: state.path,
	};
}
