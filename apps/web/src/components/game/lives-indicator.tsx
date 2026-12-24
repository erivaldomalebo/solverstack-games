import { IconHeart } from "@tabler/icons-react";
import { MAX_LIVES } from "@workspace/game-core";
import { cn } from "@workspace/ui/lib/utils";

export function LivesIndicator({ lives }: { lives: number }) {
	const alive = Math.max(0, Math.min(MAX_LIVES, lives));

	return (
		<div
			className="flex items-center gap-3"
			role="img"
			aria-label={`${alive} de ${MAX_LIVES} vidas`}
		>
			<div className="flex gap-1" aria-hidden="true">
				{Array.from({ length: MAX_LIVES }, (_, index) => {
					const isAlive = index < alive;
					return (
						<IconHeart
							// biome-ignore lint/suspicious/noArrayIndexKey: lista fixa de vidas
							key={index}
							className={cn(
								"size-5",
								isAlive
									? "fill-primary text-primary"
									: "text-paper/25",
							)}
							stroke={2}
						/>
					);
				})}
			</div>
			<span className="text-sm text-paper/70" aria-hidden="true">
				<span className="font-semibold text-paper">{alive}</span>/
				{MAX_LIVES} vidas
			</span>
		</div>
	);
}
