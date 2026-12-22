import {
	addMacro,
	addTemplate,
	defineExtension,
	Resolver,
	setResolver,
	useConfig,
} from "@kubb/kit";
import { pluginTsName } from "@kubb/plugin-ts";
import { compatibility } from "../kubb-extension.json";
import { version } from "../package.json";
import { resolveClient } from "./client";
import { resolverSolidQuery } from "./resolvers/resolverSolidQuery";
import {
	infiniteQueryOperation,
	mutationOperation,
	queryOperation,
} from "./templates";
import type { KeyTransformer, PluginSolidQuery } from "./types";

export const pluginSolidQueryName = "plugin-solid-query";
const importPath = "@tanstack/solid-query";
export const queryKeyTransformer: KeyTransformer = ({ node }) => [
	node.operationId,
];
export const mutationKeyTransformer: KeyTransformer = ({ node }) => [
	node.operationId,
];
export const pluginSolidQuery = defineExtension<PluginSolidQuery>({
	kind: "plugin",
	meta: { name: pluginSolidQueryName, version, compatibility },
	dependencies: { [pluginTsName]: { optional: true } },
	setup({
		output = { path: "hooks", barrel: { type: "named" } },
		group = null,
		include,
		exclude = [],
		override = [],
		hooks = false,
		scope = "",
		cache = false,
		infinite = false,
		client,
		query = {},
		mutation = {},
		returnType = "data",
		queryKey = queryKeyTransformer,
		mutationKey = mutationKeyTransformer,
		resolver: custom,
		macros = [],
	}) {
		if (output.mode === "file")
			throw new Error("plugin-solid-query requires directory output");
		const resolver = custom
			? Resolver.merge(resolverSolidQuery, ...[custom].flat())
			: resolverSolidQuery;
		setResolver(resolver);
		addMacro(...macros);
		addTemplate(queryOperation);
		addTemplate(infiniteQueryOperation);
		addTemplate(mutationOperation);
		return {
			output,
			group,
			include,
			exclude,
			override,
			hooks,
			scope,
			cache,
			infinite,
			returnType,
			queryKey,
			mutationKey,
			resolver,
			client: resolveClient(
				client,
				useConfig().plugins?.map((p) => p.name ?? "") ?? [],
			),
			query: query && { methods: ["GET", "QUERY"], importPath, ...query },
			mutation: mutation && {
				methods: ["POST", "PUT", "PATCH", "DELETE"],
				importPath,
				...mutation,
			},
		};
	},
});
export default pluginSolidQuery;
