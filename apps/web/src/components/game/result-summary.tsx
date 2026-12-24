import type { MatchStatus } from "@workspace/contracts";
import { formatScorePt } from "@workspace/game-core";
import { STATUS_COPY } from "@/core/game/labels";

export interface ResultStats {
	status: MatchStatus;
	stepsUsed: number;
	minSteps: number;
	elapsedSeconds: number;
	score: number;
}

export function ResultSummary({ result }: { result: ResultStats }) {
	const copy = STATUS_COPY[result.status];

	return (
		<div>
			<h2 className="font-display text-2xl font-extrabold tracking-tight text-paper-foreground sm:text-3xl">
				{copy.title}
			</h2>
			<p className="mt-1.5 text-sm text-paper-foreground/65">
				{copy.subtitle}
			</p>
			<dl className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
				<div className="rounded-lg border border-paper-foreground/12 px-3 py-2.5">
					<dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-paper-foreground/55">
						Passos
					</dt>
					<dd className="mt-1 font-display text-2xl font-extrabold tabular-nums leading-none">
						{result.stepsUsed}
					</dd>
					<dd className="mt-1 text-[0.7rem] text-paper-foreground/55">
						mín. {result.minSteps}
					</dd>
				</div>
				<div className="rounded-lg border border-paper-foreground/12 px-3 py-2.5">
					<dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-paper-foreground/55">
						Tempo
					</dt>
					<dd className="mt-1 font-display text-2xl font-extrabold tabular-nums leading-none">
						{Math.round(result.elapsedSeconds)}
					</dd>
					<dd className="mt-1 text-[0.7rem] text-paper-foreground/55">
						segundos
					</dd>
				</div>
				<div className="rounded-lg border border-paper-foreground/12 px-3 py-2.5">
					<dt className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-paper-foreground/55">
						Pontos
					</dt>
					<dd className="mt-1 font-display text-2xl font-extrabold tabular-nums leading-none">
						{formatScorePt(result.score)}
					</dd>
					<dd className="mt-1 text-[0.7rem] text-paper-foreground/55">
						{result.status === "solved" ? "de 120" : "sem pontos"}
					</dd>
				</div>
			</dl>
		</div>
	);
}
