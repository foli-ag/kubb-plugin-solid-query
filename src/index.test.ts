import { pluginSolidQueryName } from "@foliag/kubb-plugin-solid-query";
import { isExtensionManifest, manifestProblems } from "@kubb/kit";
import { describe, expect, it } from "vitest";
import manifest from "../kubb-extension.json";
import { resolveClient } from "./client";

describe("Solid Query extension", () => {
	it("ships a valid Kubb manifest", () => {
		if (!isExtensionManifest(manifest))
			throw new Error("Invalid extension manifest");
		expect(manifestProblems(manifest)).toEqual([]);
		expect(manifest.name).toBe(pluginSolidQueryName);
	});
	it("selects only registered contract clients", () => {
		const plugins = ["plugin-ts", "plugin-ky", "plugin-client"];
		expect(resolveClient("ky", plugins).pluginName).toBe("plugin-ky");
		expect(resolveClient(undefined, ["plugin-client"]).pluginName).toBe(
			"plugin-client",
		);
		expect(() => resolveClient(undefined, plugins)).toThrow(/Multiple/);
		expect(() => resolveClient("fetch", plugins)).toThrow(/plugin-fetch/);
		expect(() => resolveClient(undefined, [])).toThrow(/Register/);
	});
});
