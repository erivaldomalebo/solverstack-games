import { changedPosition } from "@workspace/game-core";
import { cn } from "@workspace/ui/lib/utils";
import { WordTiles } from "./word-tiles";

interface WordTrailProps {
	path: string[];
	display: (word: string) => string;
	isPlaying: boolean;
}

export function WordTrail({ path, display, isPlaying }: WordTrailProps) {
	return (
		<ol
			className="mt-3 flex flex-col gap-2.5"
			aria-label="Palavras já jogadas"
		>
			{path.map((word, index) => {
				const previous = index > 0 ? path[index - 1] : undefined;
				const changed = previous
					? changedPosition(previous, word)
					: null;
				const isStart = index === 0;
				const isCurrent = index === path.length - 1;
				const shown = display(word);

				return (
					<li
						key={word}
						className={cn(
							"grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[2.25rem_minmax(0,1fr)] sm:gap-3",
							index > 0 && "animate-rise",
						)}
					>
						<span
							aria-hidden="true"
							className={cn(
								"text-right font-display text-xs font-bold tabular-nums tracking-[0.12em]",
								isCurrent && isPlaying
									? "text-accent"
									: "text-paper/45",
							)}
						>
							{isStart ? "0" : String(index).padStart(2, "0")}
						</span>
						<div className="flex items-center gap-2">
							<WordTiles
								word={shown}
								changedIndex={changed}
								label={`${isStart ? "Palavra inicial" : `Passo ${index}`}: ${shown}${
									changed !== null
										? `, letra ${changed + 1} mudada`
										: ""
								}`}
								className={cn(
									"max-w-[19.5rem]",
									word.length >= 5 && "max-w-[22rem]",
								)}
							/>
							{isCurrent && isPlaying ? (
								<span
									className="size-2 shrink-0 rounded-full bg-accent"
									aria-hidden="true"
								/>
							) : null}
						</div>
					</li>
				);
			})}
		</ol>
	);
}
