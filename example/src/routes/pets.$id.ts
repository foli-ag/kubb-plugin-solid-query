import { createFileRoute } from "@tanstack/solid-router";
export const Route = createFileRoute("/pets/$id")({
	server: {
		handlers: {
			GET: ({ params }) =>
				Response.json({
					id: Number(params.id),
					name: params.id === "1" ? "Juno" : "Pico",
				}),
		},
	},
});
