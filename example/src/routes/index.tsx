import { createFileRoute } from "@tanstack/solid-router";
import { createSignal } from "solid-js";
import { getPetQueryOptions, useGetPet } from "../../../tests/generated/hooks";

const input = (id: number) => ({
	baseURL: "http://127.0.0.1:5193",
	path: { id },
});
export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		await context.queryClient.ensureQueryData(getPetQueryOptions(input(1)));
	},
	component: Pets,
});
function Pets() {
	const [id, setId] = createSignal(1);
	const pet = useGetPet(() => input(id()));
	return (
		<main>
			<h1>{pet.data.name}</h1>
			<button type="button" onClick={() => setId(id() === 1 ? 2 : 1)}>
				Next pet
			</button>
		</main>
	);
}
