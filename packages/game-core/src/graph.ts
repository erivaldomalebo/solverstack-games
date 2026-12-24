export type Graph = Map<string, string[]>;

function wildcardKeys(word: string): string[] {
	return [...word].map(
		(_, index) => `${word.slice(0, index)}*${word.slice(index + 1)}`,
	);
}

export function buildGraph(words: Iterable<string>): Graph {
	const unique = new Set(words);
	const buckets = new Map<string, string[]>();

	for (const word of unique) {
		for (const key of wildcardKeys(word)) {
			const bucket = buckets.get(key);
			if (bucket) bucket.push(word);
			else buckets.set(key, [word]);
		}
	}

	const graph: Graph = new Map();
	for (const word of unique) {
		const neighbours = wildcardKeys(word).flatMap((key) =>
			(buckets.get(key) ?? []).filter((other) => other !== word),
		);
		graph.set(word, [...new Set(neighbours)]);
	}

	return graph;
}

export function shortestPath(
	graph: Graph,
	from: string,
	to: string,
	blocked?: ReadonlySet<string>,
): string[] | null {
	if (from === to) return [from];
	if (!graph.has(from) || !graph.has(to)) return null;
	if (blocked?.has(to)) return null;

	const previous = new Map<string, string>();
	const visited = new Set<string>([from, ...(blocked ?? [])]);
	const queue: string[] = [from];

	for (let index = 0; index < queue.length; index++) {
		const word = queue[index];
		if (word === undefined) continue;

		for (const neighbour of graph.get(word) ?? []) {
			if (visited.has(neighbour)) continue;
			visited.add(neighbour);
			previous.set(neighbour, word);

			if (neighbour === to) {
				const path = [to];
				let cursor = to;
				let parent = previous.get(cursor);
				while (parent !== undefined) {
					path.unshift(parent);
					cursor = parent;
					parent = previous.get(cursor);
				}
				return path;
			}

			queue.push(neighbour);
		}
	}

	return null;
}

export function minSteps(
	graph: Graph,
	from: string,
	to: string,
): number | null {
	const path = shortestPath(graph, from, to);
	return path ? path.length - 1 : null;
}
