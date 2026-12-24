import {
	DIFFICULTIES,
	type Difficulty,
	type Puzzle,
	puzzleBankSchema,
} from "@workspace/contracts";
import { luandaDayNumber, pickDailyId } from "@workspace/game-core";
import puzzlesJson from "@/data/puzzles.json";

const bank = puzzleBankSchema.parse(puzzlesJson);
const byId = new Map<string, Puzzle>(
	bank.puzzles.map((puzzle) => [puzzle.id, puzzle]),
);

export const puzzleCounts = Object.fromEntries(
	DIFFICULTIES.map((level) => [
		level,
		bank.puzzles.filter((puzzle) => puzzle.level === level).length,
	]),
) as Record<Difficulty, number>;

export function getDailyPuzzle(dateString: string): {
	dailyNumber: number;
	puzzle: Puzzle;
} {
	const dailyNumber = luandaDayNumber(dateString);
	const id = pickDailyId(bank.daily, dateString);
	const puzzle = byId.get(id);
	if (!puzzle) throw new Error(`Puzzle diário desconhecido: ${id}`);
	return { dailyNumber, puzzle };
}

export function pickPracticePuzzle(
	level: Difficulty,
	excludeId?: string,
	random: () => number = Math.random,
): Puzzle {
	const withExclusion = bank.puzzles.filter(
		(puzzle) => puzzle.level === level && puzzle.id !== excludeId,
	);
	const pool =
		withExclusion.length > 0
			? withExclusion
			: bank.puzzles.filter((puzzle) => puzzle.level === level);
	const puzzle = pool[Math.floor(random() * pool.length)];
	if (!puzzle) throw new Error(`Sem puzzles para o nível ${level}`);
	return puzzle;
}

export function totalPuzzleCount(): number {
	return bank.puzzles.length;
}
