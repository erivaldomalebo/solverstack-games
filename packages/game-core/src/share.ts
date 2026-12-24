import type { MatchStatus } from "@workspace/contracts";

export function formatScorePt(score: number): string {
	return score.toLocaleString("pt-PT", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	});
}

export function formatElapsedPt(seconds: number): string {
	return String(Math.max(0, Math.round(seconds)));
}

export interface DailyShareInput {
	dailyNumber: number;
	status: MatchStatus;
	stepsUsed: number;
	minSteps: number;
	elapsedSeconds: number;
	score: number;
	url?: string;
}

export function buildDailyShareText({
	dailyNumber,
	status,
	stepsUsed,
	minSteps,
	elapsedSeconds,
	score,
	url,
}: DailyShareInput): string {
	const lines = [`Trilha do Louco · Diário #${dailyNumber}`];

	if (status === "solved") {
		lines.push(
			`${stepsUsed} passos (mín. ${minSteps}) · ${formatElapsedPt(elapsedSeconds)} s · ${formatScorePt(score)} pts`,
		);
	} else {
		lines.push(
			`Sem solução · ${stepsUsed} passos · ${formatElapsedPt(elapsedSeconds)} s`,
		);
	}

	if (url) lines.push(url);
	return lines.join("\n");
}
