import { pluginSolidQuery } from "@foliag/kubb-plugin-solid-query";
import { pluginAxios } from "@kubb/plugin-axios";
import { pluginTs } from "@kubb/plugin-ts";
import { defineConfig } from "kubb/config";

export default defineConfig({
	input: "./pets.json",
	output: { path: "./axios-generated", clean: true },
	plugins: [
		pluginTs(),
		pluginAxios({
			returnType: "data",
			exclude: [{ type: "operationId", pattern: "health" }],
		}),
		pluginSolidQuery({
			client: "axios",
			mutation: false,
			queryKey: ({ node }) => ["api", node.method, node.path],
			resolver: {
				query: {
					optionsName(node) {
						return this.name(node.operationId) + "Config";
					},
				},
			},
			override: [
				{ type: "operationId", pattern: "getPet", options: { hooks: true } },
			],
		}),
	],
});
