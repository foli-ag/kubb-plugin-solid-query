import { pluginFetchName } from "@kubb/plugin-fetch";
import {
	addTemplate,
	ast,
	defineExtension,
	defineTemplate,
	operationKey,
	type PluginFactory,
	type PluginOptions,
	type PluginType,
	pascalCase,
	type ResolvedPluginOptions,
} from "kubb/kit";
import { renderOperation } from "./operation.js";

export const pluginSolidQueryName = "plugin-solid-query";
interface Settings {
	hooks: boolean;
	scope: string;
	cache: boolean;
	infinite: false | { queryParam: string };
}
interface Resolved extends ResolvedPluginOptions<Resolved>, Settings {}
export type SolidQueryOptions = PluginOptions<Resolved> & Partial<Settings>;
type Plugin = PluginType<
	typeof pluginSolidQueryName,
	SolidQueryOptions,
	Resolved
>;

const { createFile, createImport, createText, createSource } = ast.factory;
const operation = defineTemplate<Plugin>({
	kind: "Operation",
	render(node, ctx) {
		if (!node.method) return null;
		const resolver = ctx.getResolver(pluginFetchName);
		const name = resolver.resolveName({
			key: operationKey(node),
			name: resolver.name(node.operationId),
		});
		const ref = ctx.from(pluginFetchName).ref(node, name);
		if (!ref.import) return null;
		const client = ctx.requirePlugin(pluginFetchName).options ?? {};
		const options = resolver.default.options<{
			sdk?: unknown;
			returnType?: string;
		}>(node, {
			options: client,
			include: client.include,
			exclude: client.exclude,
			override: client.override,
		});
		if (!options) return null;
		if (options.sdk)
			throw new Error(
				"plugin-solid-query requires standalone Fetch functions (omit sdk)",
			);
		const file = ctx.file(node, { name });
		const request = "request" + pascalCase(name);
		const { infinite, cache } = ctx.options;
		const pageParam =
			infinite &&
			node.parameters.find(
				(p) => p.in === "query" && p.name === infinite.queryParam,
			)?.name;
		const { symbols, sources } = renderOperation({
			name,
			request,
			cache,
			pageParam: pageParam || undefined,
			id: node.operationId,
			scope: ctx.options.scope,
			query: node.method.toUpperCase() === "GET",
			hooks: ctx.options.hooks,
			required:
				node.parameters.some((p) => p.required) || !!node.requestBody?.required,
			full: options.returnType !== "data",
		});
		return createFile({
			...file,
			imports: [
				createImport({
					path: ref.import.path,
					root: file.path,
					names: [{ name, alias: request }],
				}),
				createImport({ path: "@tanstack/solid-query", names: symbols }),
			],
			sources: sources.map(({ name, code }) =>
				createSource({ name, export: !!name, nodes: [createText(code)] }),
			),
		});
	},
});

export const pluginSolidQuery: PluginFactory<Plugin> = defineExtension<Plugin>({
	kind: "plugin",
	meta: { name: pluginSolidQueryName, version: "0.1.0" },
	dependencies: [pluginFetchName],
	setup({
		output = { path: "queries", barrel: { type: "named" } },
		group = null,
		include,
		exclude = [],
		override = [],
		hooks = false,
		scope = "",
		cache = false,
		infinite = false,
	}) {
		if (output.mode === "file")
			throw new Error("plugin-solid-query requires directory output");
		addTemplate(operation);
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
		};
	},
});
export default pluginSolidQuery;
