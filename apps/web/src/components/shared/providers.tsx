"use client";

import { AppProgressProvider } from "@bprogress/next";
import { Analytics } from "@vercel/analytics/next";

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<AppProgressProvider
			height="2.5px"
			color="#e4572e"
			options={{ showSpinner: false }}
			shallowRouting
		>
			<Analytics />
			{children}
		</AppProgressProvider>
	);
}
