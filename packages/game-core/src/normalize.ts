const DIACRITICS = /\p{Diacritic}/gu;
const PLAYABLE_WORD = /^[A-Z]+$/;
const INPUT_LETTERS = /[^\p{L}]/gu;

export function normalize(word: string): string {
	return word.trim().normalize("NFD").replace(DIACRITICS, "").toUpperCase();
}

export function isPlayableWord(word: string): boolean {
	return PLAYABLE_WORD.test(word);
}

export function sanitizeInput(raw: string, length: number): string {
	return raw.replace(INPUT_LETTERS, "").slice(0, length).toUpperCase();
}

export function changedPosition(a: string, b: string): number | null {
	if (a.length !== b.length) return null;

	let changed = -1;
	for (let i = 0; i < a.length; i++) {
		if (a[i] === b[i]) continue;
		if (changed !== -1) return null;
		changed = i;
	}

	return changed === -1 ? null : changed;
}

export function oneLetterApart(a: string, b: string): boolean {
	return changedPosition(a, b) !== null;
}
