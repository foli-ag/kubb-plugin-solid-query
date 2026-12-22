import type { HttpOperationNode } from "@kubb/ast";
import { type Override, operationKey, type TemplateContext } from "@kubb/kit";
import type { ClientSelector, PluginSolidQuery } from "./types";

const clients = ["plugin-fetch", "plugin-axios", "plugin-ky", "plugin-client"];
export function resolveClient(
	selector: ClientSelector | undefined,
	plugins: readonly string[],
) {
	const matches = clients.filter(
		(name) =>
			plugins.includes(name) && (!selector || name === "plugin-" + selector),
	);
	if (!matches.length)
		throw new Error(
			selector
				? "Register @kubb/plugin-" + selector
				: "Register a Kubb client plugin: fetch, axios, ky or client",
		);
	if (matches.length > 1)
		throw new Error(
			"Multiple client plugins registered. Set pluginSolidQuery({client: ...}) to select one.",
		);
	return { pluginName: matches[0] };
}

interface ContractOptions {
	sdk?: unknown;
	returnType?: "data" | "full" | "plain";
}
export function resolveClientOperation(
	node: HttpOperationNode,
	ctx: TemplateContext<PluginSolidQuery>,
) {
	const { pluginName } = ctx.options.client;
	const resolver = ctx.getResolver(pluginName);
	const plugin = ctx.requirePlugin(pluginName);
	const config = plugin.options as ContractOptions & {
		override?: Override<ContractOptions>[];
	};
	const options = resolver.default.options<ContractOptions>(node, {
		options: config,
		override: config.override,
	});
	const name = resolver.resolveName({
		key: operationKey(node),
		name: resolver.name(node.operationId),
	});
	const ref = ctx.from(pluginName).ref(node, name);
	if (!ref.import || !options) return null;
	if (options.sdk)
		throw new Error(
			"Solid Query requires standalone client functions (omit sdk)",
		);
	if (ctx.options.returnType === "full" && options.returnType === "data")
		throw new Error("Full responses require a client with returnType: 'full'");
	return {
		name,
		path: ref.import.path,
		unwrap: ctx.options.returnType === "data" && options.returnType !== "data",
	};
}
