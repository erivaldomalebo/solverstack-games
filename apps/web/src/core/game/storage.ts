import { type DailyResult, dailyResultSchema } from "@workspace/contracts";

const DAILY_PREFIX = "trilha:diario:v1:";
const TRAINING_KEY = "trilha:treino:v1:concluido";

function storageAvailable(): boolean {
	return (
		typeof window !== "undefined" &&
		typeof window.localStorage !== "undefined"
	);
}

export function readDailyResult(date: string): DailyResult | null {
	if (!storageAvailable()) return null;
	try {
		const raw = window.localStorage.getItem(`${DAILY_PREFIX}${date}`);
		if (!raw) return null;
		const parsed = dailyResultSchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}

export function saveDailyResultIfAbsent(result: DailyResult): DailyResult {
	const existing = readDailyResult(result.date);
	if (existing) return existing;
	if (storageAvailable()) {
		try {
			window.localStorage.setItem(
				`${DAILY_PREFIX}${result.date}`,
				JSON.stringify(result),
			);
		} catch {
			// Armazenamento indisponível (modo privado): o resultado vale só para esta sessão.
		}
	}
	return result;
}

export function hasCompletedTraining(): boolean {
	if (!storageAvailable()) return false;
	try {
		return window.localStorage.getItem(TRAINING_KEY) === "1";
	} catch {
		return false;
	}
}

export function markTrainingCompleted(): void {
	if (!storageAvailable()) return;
	try {
		window.localStorage.setItem(TRAINING_KEY, "1");
	} catch {
		// Sem armazenamento: o treino volta a ser pedido na próxima sessão.
	}
}
