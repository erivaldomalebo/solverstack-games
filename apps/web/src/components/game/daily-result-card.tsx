"use client";

import type { DailyResult } from "@workspace/contracts";
import Link from "next/link";
import { NextDailyCountdown } from "./next-daily-countdown";
import { ResultSummary } from "./result-summary";
import { ShareButton } from "./share-button";

interface DailyResultCardProps {
	result: DailyResult;
	dailyNumber: number;
	dateLabel: string;
}

const SECONDARY_BUTTON =
	"inline-flex h-11 items-center justify-center gap-2 rounded-md border border-paper-foreground/25 px-5 font-semibold text-paper-foreground transition-colors hover:bg-paper-foreground/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-paper-foreground/30";

export function DailyResultCard({
	result,
	dailyNumber,
	dateLabel,
}: DailyResultCardProps) {
	return (
		<section
			aria-labelledby="resultado-diario"
			className="mx-auto w-full max-w-2xl px-4 pb-16 sm:px-6"
		>
			<div className="animate-pop rounded-xl bg-paper p-6 text-paper-foreground sm:p-8">
				<p className="eyebrow text-paper-foreground/55">
					Diário #{dailyNumber} · {dateLabel}
				</p>
				<div className="mt-3">
					<ResultSummary result={result} />
				</div>

				<div className="mt-6 flex flex-wrap items-center gap-3">
					<ShareButton
						input={{
							dailyNumber,
							status: result.status,
							stepsUsed: result.stepsUsed,
							minSteps: result.minSteps,
							elapsedSeconds: result.elapsedSeconds,
							score: result.score,
						}}
					/>
					<Link href="/treino" className={SECONDARY_BUTTON}>
						Treinar mais
					</Link>
					<Link href="/" className={SECONDARY_BUTTON}>
						Início
					</Link>
				</div>

				<div className="mt-6 border-t border-paper-foreground/12 pt-4">
					<p className="text-sm leading-relaxed text-paper-foreground/70">
						Já jogaste o diário de hoje — só o primeiro resultado
						conta. O próximo par chega à meia-noite de Luanda.
					</p>
					<div className="mt-2">
						<NextDailyCountdown />
					</div>
				</div>
			</div>
		</section>
	);
}
