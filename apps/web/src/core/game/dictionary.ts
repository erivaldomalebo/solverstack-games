import { dictionaryFileSchema } from "@workspace/contracts";
import { buildGraph, type Graph, type WordLookup } from "@workspace/game-core";
import dictionaryJson from "@/data/dictionary.json";

const parsed = dictionaryFileSchema.parse(dictionaryJson);
const wordSet = new Set(parsed.words);

let graph: Graph | null = null;

export const dictionary: WordLookup = {
	has: (word) => wordSet.has(word),
	display: (word) => parsed.display[word] ?? word,
};

export function getGraph(): Graph {
	if (!graph) graph = buildGraph(parsed.words);
	return graph;
}

export const dictionaryVersion = parsed.version;
export const dictionaryWordCount = parsed.words.length;
