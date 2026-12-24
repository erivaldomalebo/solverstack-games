"use client";

import { IconArrowRight, IconLock } from "@tabler/icons-react";
import { type DailyResult, DIFFICULTIES } from "@workspace/contracts";
import {
	formatLuandaLongDate,
	formatScorePt,
	luandaDateString,
} from "@workspace/game-core";
import Link from "next/link";
import { useEffect, useState } from "react";
import { DIFFICULTY_HINT, DIFFICULTY_LABEL } from "@/core/game/labels";
import { hasCompletedTraining, readDailyResult } from "@/core/game/storage";

export function ModeCards() {
	const [date, setDate] = useState<string | null>(null);
	const [dailyResult, setDailyResult] = useState<DailyResult | null>(null);
	const [trainingDone, setTrainingDone] = useState<boolean | null>(null);

	useEffect(() => {
		const current = luandaDateString(Date.now());
		setDate(current);
		setDailyResult(readDailyResult(current));
		setTrainingDone(hasCompletedTraining());
	}, []);

	const locked = trainingDone === false;
	const dailyHref = locked ? "/treino?primeiro=1" : "/diario";

	return (
		<section
			className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6"
			aria-labelledby="trilhas-title"
		>
			<div className="mb-8 flex flex-col gap-2">
				<p className="eyebrow text-accent">Duas maneiras de jogar</p>
				<h2
					id="trilhas-title"
					className="font-display text-3xl font-extrabold tracking-tight text-paper sm:text-4xl"
				>
					Escolhe a tua trilha
				</h2>
			</div>
			<div className="grid gap-4 md:grid-cols-2 md:gap-6">
				<article className="bg-paper relative flex flex-col overflow-hidden rounded-xl p-6 text-paper-foreground sm:p-8">
					<p className="eyebrow text-paper-foreground/60">
						Desafio diário
					</p>
					<h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
						O par de hoje
					</h3>
					<p className="mt-3 max-w-md leading-relaxed text-paper-foreground/75">
						O mesmo par para todos, em Angola e no mundo. Muda à
						meia-noite de Luanda; só o primeiro resultado conta.
					</p>

					<div className="mt-6 rounded-lg border border-paper-foreground/15 px-4 py-3 text-sm">
						{date === null ? (
							<span className="text-paper-foreground/60">
								A verificar o dia…
							</span>
						) : dailyResult ? (
							<span>
								<span className="font-semibold">Concluído</span>{" "}
								· {dailyResult.stepsUsed} passos ·{" "}
								{formatScorePt(dailyResult.score)} pts
							</span>
						) : locked ? (
							<span className="inline-flex items-center gap-1.5 font-medium">
								<IconLock
									className="size-4"
									aria-hidden="true"
								/>
								Bloqueado até fazeres o primeiro treino
							</span>
						) : (
							<span>
								Disponível ·{" "}
								<span className="font-medium">
									{formatLuandaLongDate(date)}
								</span>
							</span>
						)}
					</div>

					<div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
						<Link
							href={dailyHref}
							className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-paper-foreground/40"
						>
							{dailyResult
								? "Ver resultado"
								: locked
									? "Fazer treino"
									: "Jogar agora"}
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</Link>
						<span className="text-xs text-paper-foreground/60">
							Novo par às 00:00 de Luanda
						</span>
					</div>
				</article>

				<article className="bg-card flex flex-col rounded-xl border border-paper/15 p-6 sm:p-8">
					<p className="eyebrow text-accent">Treino</p>
					<h3 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-paper">
						Corre contra o Louco
					</h3>
					<p className="mt-3 max-w-md leading-relaxed text-paper/70">
						Pratica com pares aleatórios. O computador segue sempre
						o caminho mais curto — mas pensa devagar e às vezes
						desvia-se.
					</p>

					<ul className="mt-6 grid gap-2 text-sm">
						{DIFFICULTIES.map((level) => (
							<li
								key={level}
								className="flex items-center justify-between gap-3 border-b border-paper/10 pb-2 last:border-0 last:pb-0"
							>
								<span className="font-semibold text-paper">
									{DIFFICULTY_LABEL[level]}
								</span>
								<span className="text-paper/60">
									{DIFFICULTY_HINT[level]}
								</span>
							</li>
						))}
					</ul>

					<div className="mt-auto pt-6">
						<Link
							href="/treino"
							className="inline-flex h-11 items-center gap-2 rounded-md border border-paper/30 px-5 font-semibold text-paper transition-colors hover:bg-paper/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/60"
						>
							Começar treino
							<IconArrowRight
								className="size-4"
								aria-hidden="true"
							/>
						</Link>
					</div>
				</article>
			</div>
		</section>
	);
}
