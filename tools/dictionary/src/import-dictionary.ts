import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { dictionaryFileSchema } from "@workspace/contracts";
import { normalize, WORD_LENGTHS } from "@workspace/game-core";
import { HunspellReader } from "hunspell-reader";

const { values } = parseArgs({
	options: {
		dic: { type: "string" },
		aff: { type: "string" },
		out: { type: "string", default: "apps/web/src/data/dictionary.json" },
		version: { type: "string", default: "2026.12-pt-pt" },
	},
});

if (!values.dic || !values.aff) {
	console.error(
		"Uso: bun tools/dictionary/src/import-dictionary.ts --dic pt_PT.dic --aff pt_PT.aff [--out ficheiro.json]",
	);
	process.exit(1);
}

const allowedLengths = new Set<number>(WORD_LENGTHS);
const reader = await HunspellReader.createFromFiles(values.aff, values.dic);
const rawWords: string[] = [...reader];

const words = new Set<string>();
const displayCounts = new Map<string, Map<string, number>>();

for (const rawWord of rawWords) {
	const raw = rawWord.trim();

	// A forma em minúsculas exclui nomes próprios e siglas que o Hunspell inclui.
	if (!raw || raw !== raw.toLowerCase()) continue;
	if (!/^\p{L}+$/u.test(raw)) continue;

	const normalized = normalize(raw);
	if (!/^[A-Z]+$/.test(normalized) || !allowedLengths.has(normalized.length))
		continue;

	words.add(normalized);

	const display = raw.toLocaleUpperCase("pt-PT");
	const counts = displayCounts.get(normalized) ?? new Map<string, number>();
	counts.set(display, (counts.get(display) ?? 0) + 1);
	displayCounts.set(normalized, counts);
}

const sortedWords = [...words].sort();
const display: Record<string, string> = {};

for (const word of sortedWords) {
	const counts = displayCounts.get(word);
	if (!counts) continue;
	const best = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
	if (best && best !== word) display[word] = best;
}

const output = dictionaryFileSchema.parse({
	version: values.version,
	source: "Hunspell pt_PT (Natura, Universidade do Minho) via LibreOffice/dictionaries; formas comuns: FrequencyWords pt_50k",
	lengths: [...WORD_LENGTHS],
	words: sortedWords,
	display,
});

const outPath = path.resolve(values.out);
await mkdir(path.dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(output), "utf8");

const countByLength = new Map<number, number>();
for (const word of sortedWords)
	countByLength.set(word.length, (countByLength.get(word.length) ?? 0) + 1);

console.log(`Palavras expandidas pelo Hunspell: ${rawWords.length}`);
console.log(
	`Palavras aceites: ${sortedWords.length}`,
	Object.fromEntries(countByLength),
);
console.log(`Formas com acentos guardadas: ${Object.keys(display).length}`);
console.log(`Escrito em ${outPath}`);
