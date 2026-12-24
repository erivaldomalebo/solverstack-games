import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import {
	dictionaryFileSchema,
	type Puzzle,
	puzzleBankSchema,
} from "@workspace/contracts";
import {
	buildGraph,
	MAX_PUZZLE_STEPS,
	MIN_PUZZLE_STEPS,
	minSteps,
	normalize,
	shortestPath,
} from "@workspace/game-core";
import { type CuratedPair, DAILY_PAIRS, EXTRA_PAIRS } from "./curated-pairs";

const { values } = parseArgs({
	options: {
		dictionary: {
			type: "string",
			default: "apps/web/src/data/dictionary.json",
		},
		frequency: { type: "string" },
		out: { type: "string", default: "apps/web/src/data/puzzles.json" },
		"min-frequency": { type: "string", default: "100" },
	},
});

if (!values.frequency) {
	console.error(
		"Uso: bun tools/dictionary/src/generate-puzzles.ts --frequency pt_50k.txt [--dictionary ficheiro.json] [--out puzzles.json]",
	);
	process.exit(1);
}

const dictionary = dictionaryFileSchema.parse(
	JSON.parse(await readFile(values.dictionary, "utf8")),
);
const allowed = new Set(dictionary.words);
const fullGraph = buildGraph(dictionary.words);

const minFrequency = Number(values["min-frequency"]);
const frequencyLines = (await readFile(values.frequency, "utf8")).split("\n");
const commonWords = new Set<string>();
for (const line of frequencyLines) {
	const [rawWord, rawCount] = line.trim().split(/\s+/);
	if (!rawWord || !rawCount || !/^\p{L}+$/u.test(rawWord)) continue;
	const word = normalize(rawWord);
	const count = Number(rawCount);
	if (allowed.has(word) && count >= minFrequency) commonWords.add(word);
}
const commonGraph = buildGraph(commonWords);

interface BuiltPuzzle extends Puzzle {
	commonPath: string[];
	fullPath: string[];
}

function buildPuzzle(pair: CuratedPair, label: string): BuiltPuzzle | string {
	const start = normalize(pair.start);
	const target = normalize(pair.target);

	if (!allowed.has(start))
		return `${label} ${start}→${target}: palavra inicial fora do dicionário`;
	if (!allowed.has(target))
		return `${label} ${start}→${target}: palavra final fora do dicionário`;
	if (start.length !== target.length)
		return `${label} ${start}→${target}: tamanhos diferentes`;
	if (start === target) return `${label} ${start}→${target}: palavras iguais`;

	const steps = minSteps(fullGraph, start, target);
	const fullPath = shortestPath(fullGraph, start, target);
	if (steps === null || !fullPath)
		return `${label} ${start}→${target}: sem caminho no dicionário completo`;
	if (steps < MIN_PUZZLE_STEPS || steps > MAX_PUZZLE_STEPS) {
		return `${label} ${start}→${target}: ${steps} passos fora do intervalo ${MIN_PUZZLE_STEPS}–${MAX_PUZZLE_STEPS}`;
	}

	const commonPath = shortestPath(commonGraph, start, target);
	if (!commonPath)
		return `${label} ${start}→${target}: sem caminho só com palavras comuns`;

	const level = steps <= 4 ? "facil" : steps === 5 ? "medio" : "dificil";
	return {
		id: `${start.toLowerCase()}-${target.toLowerCase()}`,
		start,
		target,
		minSteps: steps,
		level,
		commonPath,
		fullPath,
	};
}

const errors: string[] = [];
const seen = new Set<string>();
const puzzles: BuiltPuzzle[] = [];
const dailyIds: string[] = [];

function register(pair: CuratedPair, label: string, isDaily: boolean) {
	const built = buildPuzzle(pair, label);
	if (typeof built === "string") {
		errors.push(built);
		return;
	}

	const key = [built.start, built.target].sort().join("-");
	if (seen.has(key)) {
		errors.push(
			`${label} ${built.start}→${built.target}: par duplicado (ou invertido)`,
		);
		return;
	}
	seen.add(key);
	puzzles.push(built);
	if (isDaily) dailyIds.push(built.id);
}

DAILY_PAIRS.forEach((pair, index) =>
	register(pair, `diário #${index + 1}`, true),
);
EXTRA_PAIRS.forEach((pair, index) =>
	register(pair, `extra ${index + 1}`, false),
);

if (errors.length > 0) {
	console.error("Pares inválidos:");
	for (const error of errors) console.error(` - ${error}`);
	process.exit(1);
}

const bank = puzzleBankSchema.parse({
	version: 1,
	dictionaryVersion: dictionary.version,
	daily: dailyIds,
	puzzles: puzzles.map(({ id, start, target, minSteps: steps, level }) => ({
		id,
		start,
		target,
		minSteps: steps,
		level,
	})),
});

const outPath = path.resolve(values.out);
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(bank), "utf8");

const byLevel = { facil: 0, medio: 0, dificil: 0 };
for (const item of puzzles) byLevel[item.level]++;

console.log(
	`Dicionário: ${dictionary.version} · ${dictionary.words.length} palavras · ${commonWords.size} comuns (freq ≥ ${minFrequency})`,
);
console.log(
	`Puzzles: ${puzzles.length} (${byLevel.facil} fáceis, ${byLevel.medio} médios, ${byLevel.dificil} difíceis)`,
);
console.log(`Diários: ${dailyIds.length}`);
console.log("\nCaminhos mais curtos:");
for (const item of puzzles) {
	console.log(
		` ${item.id.padEnd(16)} ${item.level.padEnd(7)} ${item.minSteps} · ${item.fullPath.join(" → ")}`,
	);
}
console.log(`\nEscrito em ${outPath}`);
