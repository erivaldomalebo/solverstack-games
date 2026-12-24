import { cn } from "@workspace/ui/lib/utils";

interface WordTilesProps {
	word: string;
	changedIndex?: number | null;
	tone?: "paper" | "target";
	className?: string;
	label?: string;
}

export function WordTiles({
	word,
	changedIndex = null,
	tone = "paper",
	className,
	label,
}: WordTilesProps) {
	const length = word.length;
	const sizeClass =
		length >= 5
			? "text-[1.45rem] sm:text-[1.8rem]"
			: "text-[1.7rem] sm:text-[2.1rem]";

	return (
		<div
			role="img"
			aria-label={label ?? word}
			className={cn("grid w-full gap-1.5", className)}
			style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
		>
			{[...word].map((letter, index) => {
				const isChanged = tone === "paper" && changedIndex === index;
				return (
					<span
						// biome-ignore lint/suspicious/noArrayIndexKey: letras repetidas precisam da posição na chave
						key={`${letter}-${index}`}
						aria-hidden="true"
						className={cn(
							"flex aspect-square items-center justify-center rounded-[0.35rem] border-2 font-display font-extrabold leading-none select-none",
							sizeClass,
							tone === "target"
								? "border-accent/70 bg-accent/10 text-accent"
								: isChanged
									? "border-accent bg-accent text-accent-foreground"
									: "border-paper bg-paper text-paper-foreground",
						)}
					>
						{letter}
					</span>
				);
			})}
		</div>
	);
}
