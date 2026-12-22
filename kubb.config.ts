import { pluginSolidQuery } from "@foliag/kubb-plugin-solid-query";
import { pluginFetch } from "@kubb/plugin-fetch";
import { pluginTs } from "@kubb/plugin-ts";
import { defineConfig } from "kubb/config";
export default defineConfig({
	input: process.env.OPENAPI_INPUT ?? "./tests/pets.json",
	output: {
		path: process.env.OPENAPI_INPUT
			? "./tests/local/generated"
			: "./tests/generated",
		clean: true,
	},
	plugins: [
		pluginTs(),
		pluginFetch(),
		pluginSolidQuery({
			hooks: true,
			cache: true,
			infinite: { queryParam: "cursor" },
		}),
	],
});
