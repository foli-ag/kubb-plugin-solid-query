import { expectTypeOf } from "vitest";
import { getPetOptions, useGetPet } from "./generated/queries";

// Compile only: hooks need a Solid owner at runtime.
export function checkInference() {
	const input = { path: { id: 42 } };
	const selected = useGetPet(
		() => input,
		() => ({ select: (pet) => pet.name }),
	);
	expectTypeOf(selected.data).toEqualTypeOf<string>();
	// @ts-expect-error id is required
	getPetOptions();
	// @ts-expect-error id is numeric
	getPetOptions({ path: { id: "42" } });
}
