import type { Difficulty, Puzzle } from "@workspace/contracts";
import { type Graph, shortestPath } from "./graph";

export interface BotConfig {
	delayMs: number;
	deviationRate: number;
}

export const BOT_CONFIG: Record<Difficulty, BotConfig> = {
	facil: { delayMs: 6500, deviationRate: 0.35 },
	medio: { delayMs: 4200, deviationRate: 0.2 },
	dificil: { delayMs: 2600, deviationRate: 0.08 },
};

export interface BotState {
	difficulty: Difficulty;
	path: string[];
	status: "racing" | "solved";
	startedAt: number;
	finishedAt: number | null;
	nextMoveAt: number;
}

export function createBot(
	puzzle: Puzzle,
	difficulty: Difficulty,
	now: number,
): BotState {
	const config = BOT_CONFIG[difficulty];
	return {
		difficulty,
		path: [puzzle.start],
		status: "racing",
		startedAt: now,
		finishedAt: null,
		nextMoveAt: now + config.delayMs,
	};
}

export function botSteps(bot: BotState): number {
	return Math.max(0, bot.path.length - 1);
}

export function tickBot(
	bot: BotState,
	puzzle: Puzzle,
	graph: Graph,
	now: number,
	random: () => number = Math.random,
): BotState {
	if (bot.status === "solved" || now < bot.nextMoveAt) return bot;

	const config = BOT_CONFIG[bot.difficulty];
	const current = bot.path[bot.path.length - 1];
	if (current === undefined) return bot;

	const visited = new Set(bot.path);
	const planned = shortestPath(graph, current, puzzle.target, visited);
	if (!planned || planned.length < 2) {
		return {
			...bot,
			status: "solved",
			finishedAt: bot.finishedAt ?? now,
			nextMoveAt: Number.POSITIVE_INFINITY,
		};
	}

	let next = planned[1];
	if (next === undefined) return bot;

	if (random() < config.deviationRate) {
		const alternatives = (graph.get(current) ?? []).filter(
			(word) =>
				!visited.has(word) && word !== next && word !== puzzle.target,
		);
		const alternative =
			alternatives[Math.floor(random() * alternatives.length)];
		if (
			alternative !== undefined &&
			shortestPath(
				graph,
				alternative,
				puzzle.target,
				new Set([...visited, alternative]),
			)
		) {
			next = alternative;
		}
	}

	const path = [...bot.path, next];
	const solved = next === puzzle.target;

	return {
		...bot,
		path,
		status: solved ? "solved" : "racing",
		finishedAt: solved ? now : null,
		nextMoveAt: solved ? Number.POSITIVE_INFINITY : now + config.delayMs,
	};
}
