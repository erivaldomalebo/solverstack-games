"use client";

import { IconSend } from "@tabler/icons-react";
import { changedPosition, sanitizeInput } from "@workspace/game-core";
import { cn } from "@workspace/ui/lib/utils";
import { useEffect, useRef } from "react";

interface WordInputProps {
	currentWord: string;
	input: string;
	onInputChange: (value: string) => void;
	onSubmit: () => void;
	disabled: boolean;
	shakeKey: number;
}

export function WordInput({
	currentWord,
	input,
	onInputChange,
	onSubmit,
	disabled,
	shakeKey,
}: WordInputProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const length = currentWord.length;
	const normalized = input
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toUpperCase();
	const previewChanged =
		input.length === length
			? changedPosition(currentWord, normalized)
			: null;
	const cells = Array.from({ length }, (_, index) => input[index] ?? "");

	useEffect(() => {
		if (typeof window === "undefined") return;
		if (window.matchMedia("(pointer: fine)").matches)
			inputRef.current?.focus();
	}, []);

	useEffect(() => {
		if (shakeKey === 0) return;
		if (
			document.activeElement !== document.body &&
			!inputRef.current?.matches(":focus")
		) {
			inputRef.current?.focus();
		}
	}, [shakeKey]);

	const handleSubmit = () => {
		if (disabled || input.length === 0) return;
		onSubmit();
		window.requestAnimationFrame(() => inputRef.current?.focus());
	};

	const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
		if (event.key !== "Enter") return;
		if (event.nativeEvent.isComposing || event.keyCode === 229) return;
		event.preventDefault();
		handleSubmit();
	};

	const tileSize =
		length >= 5
			? "text-[1.45rem] sm:text-[1.8rem]"
			: "text-[1.7rem] sm:text-[2.1rem]";

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				handleSubmit();
			}}
			className="flex flex-col gap-3"
		>
			<label htmlFor="jogada" className="eyebrow text-paper/60">
				A tua jogada
			</label>
			<div className="relative w-full">
				<div
					key={shakeKey}
					aria-hidden="true"
					className={cn(
						"grid w-full gap-1.5",
						length >= 5 ? "max-w-[22rem]" : "max-w-[19.5rem]",
						shakeKey > 0 && "animate-shake",
					)}
					style={{
						gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))`,
					}}
				>
					{cells.map((letter, index) => {
						const isEmpty = letter === "";
						const isChanged = previewChanged === index;
						return (
							<span
								// biome-ignore lint/suspicious/noArrayIndexKey: células posicionais da palavra
								key={index}
								className={cn(
									"flex aspect-square items-center justify-center rounded-[0.35rem] border-2 font-display font-extrabold uppercase leading-none select-none",
									tileSize,
									isEmpty
										? "border-dashed border-paper/25 bg-transparent text-transparent"
										: isChanged
											? "border-accent bg-accent text-accent-foreground"
											: "border-paper bg-paper text-paper-foreground",
								)}
							>
								{isEmpty ? "·" : letter}
							</span>
						);
					})}
				</div>
				<input
					ref={inputRef}
					id="jogada"
					name="jogada"
					value={input}
					onChange={(event) =>
						onInputChange(sanitizeInput(event.target.value, length))
					}
					onKeyDown={handleKeyDown}
					disabled={disabled}
					autoComplete="off"
					autoCapitalize="characters"
					autoCorrect="off"
					enterKeyHint="send"
					spellCheck={false}
					aria-describedby="jogada-ajuda"
					className="absolute inset-0 h-full w-full cursor-text rounded-[0.35rem] opacity-0 disabled:cursor-not-allowed"
				/>
			</div>
			<p id="jogada-ajuda" className="text-xs text-paper/50">
				Uma letra diferente da palavra atual. Acentos não contam.
			</p>
			<div className="flex flex-wrap items-center gap-3">
				<button
					type="submit"
					disabled={disabled || input.length === 0}
					className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-45"
				>
					<IconSend className="size-4" aria-hidden="true" />
					Enviar jogada
				</button>
				<span className="text-xs text-paper/45">
					Enter também envia
				</span>
			</div>
		</form>
	);
}
