import { HydrationScript } from "@solidjs/web";
import type { QueryClient } from "@tanstack/solid-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/solid-router";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
	{
		notFoundComponent: () => <p>Page not found</p>,
		component: () => (
			<html lang="en">
				<head>
					<HydrationScript />
					<HeadContent />
				</head>
				<body>
					<Outlet />
					<Scripts />
				</body>
			</html>
		),
	},
);
