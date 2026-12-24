import { describe, expect, test } from "bun:test";
import type { Puzzle } from "@workspace/contracts";
import {
	BOT_CONFIG,
	botSteps,
	buildDailyShareText,
	buildGraph,
	calculateScore,
	changedPosition,
	checkTimeout,
	createBot,
	createMatch,
	formatLuandaLongDate,
	formatShortDate,
	getResult,
	luandaDateString,
	luandaDayNumber,
	matchDeadline,
	minSteps,
	normalize,
	oneLetterApart,
	pickDailyId,
	secondsLeftCeil,
	secondsRemaining,
	shortestPath,
	submitMove,
	tickBot,
	undoLastMove,
} from "./index";

const WORDS = ["PATO", "PATA", "MATA", "LATA", "LOTA", "LOTE"];
const dictionary = {
	has: (word: string) => WORDS.includes(word),
	display: (word: string) => word,
};

const puzzle: Puzzle = {
	id: "pato-lote",
	start: "PATO",
	target: "LOTE",
	minSteps: 4,
	level: "facil",
};

describe("normalize", () => {
	test("remove diacríticos e passa a maiúsculas", () => {
		expect(normalize("água")).toBe("AGUA");
		expect(normalize("coração")).toBe("CORACAO");
		expect(normalize("  Aqui  ")).toBe("AQUI");
	});

	test("cedilha equivale a C", () => {
		expect(normalize("caça")).toBe("CACA");
		expect(normalize("CINZA")).toBe("CINZA");
	});
});

describe("changedPosition", () => {
	test("deteta a posição da única letra trocada", () => {
		expect(changedPosition("PATO", "PATA")).toBe(3);
		expect(changedPosition("PATO", "GATO")).toBe(0);
		expect(oneLetterApart("PATO", "PXTO")).toBe(true);
	});

	test("rejeita duas letras, zero letras e tamanhos diferentes", () => {
		expect(changedPosition("PATO", "GATA")).toBeNull();
		expect(changedPosition("PATO", "PATO")).toBeNull();
		expect(changedPosition("PATO", "PATOS")).toBeNull();
	});
});

describe("graph", () => {
	const graph = buildGraph(WORDS);

	test("calcula o caminho mais curto", () => {
		expect(minSteps(graph, "PATO", "LOTE")).toBe(4);
		expect(shortestPath(graph, "PATO", "LOTE")).toEqual([
			"PATO",
			"PATA",
			"LATA",
			"LOTA",
			"LOTE",
		]);
	});

	test("devolve null quando não há caminho", () => {
		const disconnected = buildGraph(["PATO", "LOTE", "LUA"]);
		expect(minSteps(disconnected, "PATO", "LOTE")).toBeNull();
		expect(shortestPath(disconnected, "PATO", "LUA")).toBeNull();
	});

	test("respeita palavras bloqueadas", () => {
		const path = shortestPath(
			graph,
			"PATO",
			"LOTE",
			new Set(["LATA", "MATA"]),
		);
		expect(path).toBeNull();
	});
});

describe("calculateScore", () => {
	test("máximo de 120 pontos com passos mínimos e tempo total", () => {
		expect(
			calculateScore({ minSteps: 5, stepsUsed: 5, secondsRemaining: 90 }),
		).toBe(120);
	});

	test("sem bónus de tempo quando os 90 s acabam", () => {
		expect(
			calculateScore({ minSteps: 5, stepsUsed: 10, secondsRemaining: 0 }),
		).toBe(50);
	});

	test("arredonda a 2 casas", () => {
		expect(
			calculateScore({
				minSteps: 5,
				stepsUsed: 7,
				secondsRemaining: 33.333,
			}),
		).toBe(78.84);
	});

	test("nunca dá pontos sem passos", () => {
		expect(
			calculateScore({ minSteps: 3, stepsUsed: 0, secondsRemaining: 60 }),
		).toBe(0);
	});
});

describe("match", () => {
	test("aceita jogadas válidas e resolve o puzzle", () => {
		const start = createMatch(puzzle, 1_000);
		const first = submitMove(start, "pata", dictionary, 2_000);
		expect(first.accepted).toBe(true);
		expect(first.state.path).toEqual(["PATO", "PATA"]);

		const second = submitMove(first.state, "lata", dictionary, 3_000);
		expect(second.accepted).toBe(true);

		const third = submitMove(second.state, "lota", dictionary, 4_000);
		expect(third.accepted).toBe(true);

		const fourth = submitMove(third.state, "lote", dictionary, 5_000);
		expect(fourth.solved).toBe(true);

		const result = getResult(fourth.state);
		expect(result.status).toBe("solved");
		expect(result.stepsUsed).toBe(4);
		expect(result.score).toBeGreaterThan(100);
		expect(result.score).toBeLessThanOrEqual(120);
	});

	test("palavra inexistente tira uma vida", () => {
		const start = createMatch(puzzle, 0);
		const outcome = submitMove(start, "PXTO", dictionary, 1_000);
		expect(outcome.accepted).toBe(false);
		expect(outcome.reason).toBe("INVALID_WORD");
		expect(outcome.lifeLost).toBe(true);
		expect(outcome.state.lives).toBe(4);
		expect(outcome.state.path).toEqual(["PATO"]);
	});

	test("duas letras trocadas são rejeitadas sem perder vida", () => {
		const start = createMatch(puzzle, 0);
		const outcome = submitMove(start, "GATA", dictionary, 1_000);
		expect(outcome.reason).toBe("NOT_ONE_LETTER");
		expect(outcome.lifeLost).toBe(false);
		expect(outcome.state.lives).toBe(5);
	});

	test("palavra repetida é rejeitada sem perder vida", () => {
		const start = createMatch(puzzle, 0);
		const moved = submitMove(start, "PATA", dictionary, 1_000);
		const repeated = submitMove(moved.state, "PATO", dictionary, 2_000);
		expect(repeated.reason).toBe("REPEATED_WORD");
		expect(repeated.lifeLost).toBe(false);
		expect(repeated.state.lives).toBe(5);
	});

	test("termina como derrota quando as vidas chegam a zero", () => {
		const start = createMatch(puzzle, 0);
		let state = start;
		for (const word of ["PZTO", "PXTO", "PYTO", "PWTO", "PVTO"]) {
			state = submitMove(state, word, dictionary, 1_000).state;
		}
		expect(state.lives).toBe(0);
		expect(state.status).toBe("eliminated");
		expect(getResult(state).score).toBe(0);
	});

	test("desfazer remove o último passo e não devolve vidas", () => {
		const start = createMatch(puzzle, 0);
		const invalid = submitMove(start, "PXTO", dictionary, 1_000).state;
		const moved = submitMove(invalid, "PATA", dictionary, 2_000).state;
		const undone = undoLastMove(moved);

		expect(undone.path).toEqual(["PATO"]);
		expect(undone.lives).toBe(4);
		expect(matchDeadline(undone)).toBe(matchDeadline(start));
		expect(secondsRemaining(undone, 3_000)).toBeLessThan(
			secondsRemaining(moved, 2_000),
		);
	});

	test("o tempo esgota aos 90 s", () => {
		const start = createMatch(puzzle, 0);
		expect(checkTimeout(start, 89_999).status).toBe("playing");
		expect(secondsLeftCeil(start, 0)).toBe(90);

		const timedOut = checkTimeout(start, 90_000);
		expect(timedOut.status).toBe("timeout");
		expect(timedOut.finishedAt).toBe(90_000);

		const late = submitMove(start, "PATA", dictionary, 90_001);
		expect(late.reason).toBe("TIME_UP");
		expect(late.state.lives).toBe(5);
	});
});

describe("bot", () => {
	test("segue o caminho mais curto quando não desvia", () => {
		const graph = buildGraph(WORDS);
		let bot = createBot(puzzle, "facil", 0);
		const delay = BOT_CONFIG.facil.delayMs;

		bot = tickBot(bot, puzzle, graph, delay, () => 0.99);
		expect(bot.path).toEqual(["PATO", "PATA"]);

		bot = tickBot(bot, puzzle, graph, delay * 2, () => 0.99);
		bot = tickBot(bot, puzzle, graph, delay * 3, () => 0.99);
		bot = tickBot(bot, puzzle, graph, delay * 4, () => 0.99);

		expect(bot.status).toBe("solved");
		expect(bot.finishedAt).toBe(delay * 4);
		expect(botSteps(bot)).toBe(4);
	});

	test("nunca repete palavras e cada passo difere numa letra", () => {
		const graph = buildGraph(WORDS);
		let bot = createBot(puzzle, "dificil", 0);
		const delay = BOT_CONFIG.dificil.delayMs;

		for (let now = delay; now <= delay * 12; now += delay) {
			bot = tickBot(bot, puzzle, graph, now, () => 0);
		}

		expect(new Set(bot.path).size).toBe(bot.path.length);
		for (let index = 1; index < bot.path.length; index++) {
			expect(
				oneLetterApart(
					bot.path[index - 1] ?? "",
					bot.path[index] ?? "",
				),
			).toBe(true);
		}
	});
});

describe("daily", () => {
	test("o dia muda às 00:00 de Luanda (UTC+1)", () => {
		expect(luandaDateString(Date.parse("2026-12-24T22:59:59Z"))).toBe(
			"2026-12-24",
		);
		expect(luandaDateString(Date.parse("2026-12-24T23:00:00Z"))).toBe(
			"2026-12-25",
		);
	});

	test("numera e escalona os diários", () => {
		expect(luandaDayNumber("2026-12-24")).toBe(1);
		expect(luandaDayNumber("2026-12-25")).toBe(2);

		const ids = ["a", "b", "c"];
		expect(pickDailyId(ids, "2026-12-24")).toBe("a");
		expect(pickDailyId(ids, "2026-12-26")).toBe("c");
		expect(pickDailyId(ids, "2026-12-27")).toBe("a");
		expect(pickDailyId(ids, "2026-12-23")).toBe("c");
	});

	test("formata datas em português", () => {
		expect(formatLuandaLongDate("2026-12-24")).toBe(
			"24 de dezembro de 2026",
		);
		expect(formatShortDate("2026-12-24")).toBe("24 dez 2026");
	});
});

describe("share", () => {
	test("mostra passos e tempo sem revelar palavras", () => {
		const text = buildDailyShareText({
			dailyNumber: 1,
			status: "solved",
			stepsUsed: 5,
			minSteps: 4,
			elapsedSeconds: 41.6,
			score: 102.5,
			url: "https://exemplo.pt",
		});

		expect(text).toContain("Trilha do Louco · Diário #1");
		expect(text).toContain("5 passos");
		expect(text).toContain("42 s");
		expect(text).toContain("102,50 pts");
		expect(text).toContain("https://exemplo.pt");
	});

	test("mostra derrota sem pontos", () => {
		const text = buildDailyShareText({
			dailyNumber: 7,
			status: "eliminated",
			stepsUsed: 2,
			minSteps: 5,
			elapsedSeconds: 54,
			score: 0,
		});

		expect(text).toContain("Sem solução");
		expect(text).toContain("2 passos");
		expect(text).not.toContain("pts");
	});
});
