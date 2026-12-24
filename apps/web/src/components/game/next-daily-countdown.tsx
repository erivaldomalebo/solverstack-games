"use client";

import { msUntilNextLuandaMidnight } from "@workspace/game-core";
import { useEffect, useState } from "react";

function formatDuration(ms: number): string {
	const totalSeconds = Math.max(0, Math.floor(ms / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	return [hours, minutes, seconds]
		.map((part) => String(part).padStart(2, "0"))
		.join(":");
}

export function NextDailyCountdown() {
	const [remaining, setRemaining] = useState<number | null>(null);

	useEffect(() => {
		const update = () =>
			setRemaining(msUntilNextLuandaMidnight(Date.now()));
		update();
		const timer = window.setInterval(update, 1000);
		return () => window.clearInterval(timer);
	}, []);

	return (
		<p className="text-sm text-paper-foreground/65">
			Próximo par em{" "}
			<span className="font-display font-bold tabular-nums text-paper-foreground">
				{remaining === null ? "--:--:--" : formatDuration(remaining)}
			</span>
		</p>
	);
}
