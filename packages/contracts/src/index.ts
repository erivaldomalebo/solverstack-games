import { z } from "zod";

export const DIFFICULTIES = ["facil", "medio", "dificil"] as const;

export const difficultySchema = z.enum(DIFFICULTIES);
export type Difficulty = z.infer<typeof difficultySchema>;

export const MATCH_STATUSES = [
	"playing",
	"solved",
	"eliminated",
	"timeout",
] as const;

export const matchStatusSchema = z.enum(MATCH_STATUSES);
export type MatchStatus = z.infer<typeof matchStatusSchema>;

export const ERROR_CODES = [
	"INVALID_WORD",
	"NOT_ONE_LETTER",
	"REPEATED_WORD",
	"ROOM_FULL",
	"ROOM_EXPIRED",
	"TIME_UP",
	"GAME_OVER",
	"INTERNAL_ERROR",
] as const;

export const errorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

export const normalizedWordSchema = z
	.string()
	.regex(/^[A-Z]{4,5}$/, "Palavra normalizada inválida.");

export const puzzleSchema = z
	.object({
		id: z.string().regex(/^[a-z]+-[a-z]+$/),
		start: normalizedWordSchema,
		target: normalizedWordSchema,
		minSteps: z.number().int().min(3).max(7),
		level: difficultySchema,
	})
	.refine((puzzle) => puzzle.start.length === puzzle.target.length, {
		message: "As palavras do par têm de ter o mesmo tamanho.",
	})
	.refine((puzzle) => puzzle.start !== puzzle.target, {
		message: "As palavras do par têm de ser diferentes.",
	});

export type Puzzle = z.infer<typeof puzzleSchema>;

export const puzzleBankSchema = z.object({
	version: z.number().int().positive(),
	dictionaryVersion: z.string().min(1),
	puzzles: z.array(puzzleSchema).min(1),
	daily: z.array(z.string().min(1)).min(1),
});

export type PuzzleBank = z.infer<typeof puzzleBankSchema>;

export const dictionaryFileSchema = z.object({
	version: z.string().min(1),
	source: z.string().min(1),
	lengths: z.array(z.number().int().min(3).max(8)).min(1),
	words: z.array(z.string().regex(/^[A-Z]+$/)).min(1),
	display: z.record(z.string(), z.string()),
});

export type DictionaryFile = z.infer<typeof dictionaryFileSchema>;

export const moveRequestSchema = z.object({
	word: z
		.string()
		.trim()
		.min(1)
		.max(12)
		.regex(/^[\p{L}\s-]+$/u, "A jogada só pode conter letras."),
	seq: z.number().int().nonnegative(),
});

export type MoveRequest = z.infer<typeof moveRequestSchema>;

export const moveResultSchema = z.object({
	accepted: z.boolean(),
	reason: errorCodeSchema.nullable(),
	lives: z.number().int().min(0).max(5),
	solved: z.boolean(),
	normalized: z.string(),
});

export type MoveResult = z.infer<typeof moveResultSchema>;

export const wordReportSchema = z.object({
	word: z
		.string()
		.trim()
		.min(2)
		.max(12)
		.regex(/^[\p{L}]+$/u),
});

export type WordReport = z.infer<typeof wordReportSchema>;

export const roomCodeSchema = z.string().regex(/^[A-Z0-9]{6}$/);

export const dailyResultSchema = z.object({
	date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	puzzleId: z.string().min(1),
	status: matchStatusSchema,
	stepsUsed: z.number().int().nonnegative(),
	minSteps: z.number().int().positive(),
	elapsedSeconds: z.number().nonnegative(),
	score: z.number().nonnegative(),
	lives: z.number().int().min(0).max(5),
});

export type DailyResult = z.infer<typeof dailyResultSchema>;
