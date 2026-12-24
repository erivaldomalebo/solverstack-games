import { ROUND_SECONDS } from "./constants";

export function roundScore(value: number): number {
	return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface ScoreInput {
	minSteps: number;
	stepsUsed: number;
	secondsRemaining: number;
	roundSeconds?: number;
}

export function calculateScore({
	minSteps,
	stepsUsed,
	secondsRemaining,
	roundSeconds = ROUND_SECONDS,
}: ScoreInput): number {
	if (stepsUsed <= 0 || minSteps <= 0) return 0;

	const clampedRemaining = Math.min(
		Math.max(secondsRemaining, 0),
		roundSeconds,
	);
	const base = 100 * (minSteps / stepsUsed);
	const timeBonus = 20 * (clampedRemaining / roundSeconds);

	return roundScore(base + timeBonus);
}
