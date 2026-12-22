import { expectTypeOf } from "vitest";
import { getPetQueryOptions, useGetPet } from "./generated/hooks";

// Compile only: hooks need a Solid owner at runtime.
export function checkInference() {
	const input = { path: { id: 42 } };
	const selected = useGetPet(
		() => input,
		() => ({ select: (pet) => pet.name }),
	);
	expectTypeOf(selected.data).toEqualTypeOf<string>();
	// @ts-expect-error id is required
	getPetQueryOptions();
	// @ts-expect-error id is numeric
	getPetQueryOptions({ path: { id: "42" } });
}
