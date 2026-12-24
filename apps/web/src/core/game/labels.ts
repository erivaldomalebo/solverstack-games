import type { Difficulty, MatchStatus } from "@workspace/contracts";

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
	facil: "Fácil",
	medio: "Médio",
	dificil: "Difícil",
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
	facil: "3 a 4 passos",
	medio: "5 passos",
	dificil: "6 a 7 passos",
};

export const STATUS_COPY: Record<
	MatchStatus,
	{ title: string; subtitle: string }
> = {
	playing: {
		title: "Em jogo",
		subtitle: "A trilha continua.",
	},
	solved: {
		title: "Chegaste ao fim da trilha.",
		subtitle: "O Louco assentiu e seguiu caminho.",
	},
	eliminated: {
		title: "Ficaste sem vidas.",
		subtitle: "Cinco palavras fora do dicionário e a trilha fecha-se.",
	},
	timeout: {
		title: "O tempo esgotou.",
		subtitle: "Noventa segundos passaram depressa.",
	},
};

export const BOT_DEVIATION_COPY: Record<Difficulty, string> = {
	facil: "pensa 6,5 s por passo e desvia-se 35% das vezes",
	medio: "pensa 4,2 s por passo e desvia-se 20% das vezes",
	dificil: "pensa 2,6 s por passo e desvia-se 8% das vezes",
};
