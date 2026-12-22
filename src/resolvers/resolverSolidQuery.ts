import type { HttpOperationNode } from "@kubb/ast";
import { casing, createResolver, operationKey, type Resolver } from "@kubb/kit";
import type { PluginSolidQuery, ResolverSolidQuery, Variant } from "../types";

function names(variant: Variant): ResolverSolidQuery[Variant] {
	const suffix =
		variant === "mutation"
			? "Mutation"
			: variant === "infiniteQuery"
				? "InfiniteQuery"
				: "Query";
	function member(kind: string, format: (base: string) => string) {
		return function (this: Resolver, node: HttpOperationNode) {
			return this.resolveName({
				key: operationKey(node, variant, kind),
				name: format(this.name(node.operationId)),
			});
		};
	}
	return {
		name: member(
			"hook",
			(base) =>
				"use" +
				casing.capitalize(base) +
				(variant === "infiniteQuery" ? "Infinite" : ""),
		),
		optionsName: member("options", (base) => base + suffix + "Options"),
		keyName: member("key", (base) => base + suffix + "Key"),
		keyTypeName: member(
			"keyType",
			(base) => casing.capitalize(base) + suffix + "Key",
		),
	};
}

export const resolverSolidQuery = createResolver<PluginSolidQuery>({
	pluginName: "plugin-solid-query",
	name(name) {
		return this.default.name(casing.camel(name));
	},
	query: names("query"),
	infiniteQuery: names("infiniteQuery"),
	mutation: names("mutation"),
});
