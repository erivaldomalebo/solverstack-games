import { DAILY_LAUNCH_DATE, LUANDA_UTC_OFFSET_MINUTES } from "./constants";

const DAY_MS = 86_400_000;
const SHIFT_MS = LUANDA_UTC_OFFSET_MINUTES * 60_000;

const MONTHS_LONG = [
	"janeiro",
	"fevereiro",
	"março",
	"abril",
	"maio",
	"junho",
	"julho",
	"agosto",
	"setembro",
	"outubro",
	"novembro",
	"dezembro",
] as const;

const MONTHS_SHORT = [
	"jan",
	"fev",
	"mar",
	"abr",
	"mai",
	"jun",
	"jul",
	"ago",
	"set",
	"out",
	"nov",
	"dez",
] as const;

export function luandaDateString(now: number): string {
	return new Date(now + SHIFT_MS).toISOString().slice(0, 10);
}

export function luandaDayNumber(
	dateString: string,
	launchDate: string = DAILY_LAUNCH_DATE,
): number {
	const day = Date.parse(`${dateString}T00:00:00Z`);
	const launch = Date.parse(`${launchDate}T00:00:00Z`);
	return Math.floor((day - launch) / DAY_MS) + 1;
}

export function pickDailyId(
	dailyIds: readonly string[],
	dateString: string,
	launchDate?: string,
): string {
	const count = dailyIds.length;
	const index =
		(((luandaDayNumber(dateString, launchDate) - 1) % count) + count) %
		count;
	const id = dailyIds[index];
	if (id === undefined) throw new Error("Banco de puzzles diários vazio.");
	return id;
}

export function msUntilNextLuandaMidnight(now: number): number {
	const shifted = now + SHIFT_MS;
	const nextMidnight = (Math.floor(shifted / DAY_MS) + 1) * DAY_MS;
	return nextMidnight - shifted;
}

function parseDateParts(dateString: string): [number, number, number] | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
	if (!match) return null;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (!year || month < 1 || month > 12 || day < 1 || day > 31) return null;
	return [year, month, day];
}

export function formatLuandaLongDate(dateString: string): string {
	const parts = parseDateParts(dateString);
	if (!parts) return dateString;
	const [year, month, day] = parts;
	return `${day} de ${MONTHS_LONG[month - 1]} de ${year}`;
}

export function formatShortDate(dateString: string): string {
	const parts = parseDateParts(dateString);
	if (!parts) return dateString;
	const [year, month, day] = parts;
	return `${day} ${MONTHS_SHORT[month - 1]} ${year}`;
}
