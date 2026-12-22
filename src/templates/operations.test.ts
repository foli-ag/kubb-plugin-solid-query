import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it.each(["useGetPet", "useUpdatePet", "useListPetsInfinite"])(
	"renders %s with Fetch",
	(name) => {
		const output = readFileSync(
			"tests/generated/hooks/" + name + ".ts",
			"utf8",
		);
		expect(output).toMatchSnapshot();
	},
);

it("respects Axios exclusions, config overrides, key transforms and custom names", () => {
	const dir = "tests/axios-generated/hooks/";
	expect(readdirSync(dir).sort()).toEqual([
		"index.ts",
		"useGetPet.ts",
		"useListPets.ts",
	]);
	const get = readFileSync(dir + "useGetPet.ts", "utf8");
	expect(get).toContain("function getPetConfig(");
	expect(get).toContain("function useGetPet<");
	expect(get).toContain('["api", "GET", "/pets/{id}"');
	expect(get).not.toContain("result.data");
	expect(readFileSync(dir + "useListPets.ts", "utf8")).not.toContain(
		"useSolidQuery",
	);
});
