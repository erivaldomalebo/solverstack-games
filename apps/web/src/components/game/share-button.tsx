"use client";

import { IconCheck, IconShare2 } from "@tabler/icons-react";
import {
	buildDailyShareText,
	type DailyShareInput,
} from "@workspace/game-core";
import { useState } from "react";

type ShareState = "idle" | "copied" | "error";

export function ShareButton({
	input,
}: {
	input: Omit<DailyShareInput, "url">;
}) {
	const [state, setState] = useState<ShareState>("idle");

	const share = async () => {
		const text = buildDailyShareText({
			...input,
			url: window.location.origin,
		});

		try {
			if (typeof navigator.share === "function") {
				await navigator.share({ text });
				return;
			}
			await navigator.clipboard.writeText(text);
			setState("copied");
			window.setTimeout(() => setState("idle"), 2400);
		} catch (error) {
			if (error instanceof DOMException && error.name === "AbortError")
				return;
			try {
				await navigator.clipboard.writeText(text);
				setState("copied");
				window.setTimeout(() => setState("idle"), 2400);
			} catch {
				setState("error");
			}
		}
	};

	return (
		<div>
			<button
				type="button"
				onClick={share}
				className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-paper-foreground/30"
			>
				{state === "copied" ? (
					<IconCheck className="size-4" aria-hidden="true" />
				) : (
					<IconShare2 className="size-4" aria-hidden="true" />
				)}
				{state === "copied" ? "Copiado" : "Partilhar resultado"}
			</button>
			<output className="sr-only">
				{state === "copied"
					? "Resultado copiado para a área de transferência."
					: ""}
			</output>
			{state === "error" ? (
				<div className="mt-3">
					<p className="text-xs text-paper-foreground/70">
						Não foi possível partilhar. Copia o texto abaixo:
					</p>
					<textarea
						readOnly
						value={buildDailyShareText({
							...input,
							url:
								typeof window !== "undefined"
									? window.location.origin
									: "",
						})}
						className="mt-1.5 h-24 w-full rounded-md border border-paper-foreground/20 bg-paper-foreground/5 p-2 text-xs text-paper-foreground"
						aria-label="Texto do resultado para copiar"
					/>
				</div>
			) : null}
		</div>
	);
}
