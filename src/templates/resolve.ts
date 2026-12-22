import { isHttpOperationNode, type OperationNode } from "@kubb/ast";
import { casing, operationKey, type TemplateContext } from "@kubb/kit";
import { resolveClientOperation } from "../client";
import type { PluginSolidQuery, Variant } from "../types";

export function resolveHook(
	node: OperationNode,
	ctx: TemplateContext<PluginSolidQuery>,
	variant: Variant,
) {
	if (!isHttpOperationNode(node)) return null;
	const {
		query,
		mutation,
		infinite,
		scope,
		queryKey,
		mutationKey,
		hooks,
		cache,
	} = ctx.options;
	const matches = (method: string) =>
		method.toUpperCase() === node.method.toUpperCase();
	const isMutation = variant === "mutation";
	const isQuery = query && query.methods.some(matches);
	if (
		isMutation
			? isQuery || !mutation || !mutation.methods.some(matches)
			: !isQuery
	)
		return null;
	const config = isMutation ? mutation : query;
	if (!config) return null;
	const pageParam = infinite ? infinite.queryParam : undefined;
	if (
		variant === "infiniteQuery" &&
		!node.parameters.some((p) => p.in === "query" && p.name === pageParam)
	)
		return null;
	const client = resolveClientOperation(node, ctx);
	if (!client) return null;
	const naming = ctx.resolver[variant];
	const base = ctx.resolver.name(node.operationId);
	const fileName = ctx.resolver.resolveName({
		key: operationKey(node, "file", variant),
		scope: "file",
		name:
			"use" +
			casing.capitalize(base) +
			(variant === "infiniteQuery" ? "Infinite" : ""),
	});
	const transform = isMutation ? mutationKey : queryKey;
	const prefix = [...(scope ? [scope] : []), ...transform({ node, variant })];
	if (variant === "infiniteQuery") prefix.push("infinite");
	const required =
		node.parameters.some((p) => p.required) || !!node.requestBody?.required;
	return {
		variant,
		client,
		hooks,
		cache,
		base,
		required,
		pageParam,
		params: required ? "input: Input" : "input: Input = {}",
		prefix: prefix.map((key) => JSON.stringify(key)).join(", "),
		file: ctx.file(node, { name: fileName }),
		importPath: config.importPath,
		hook: naming.name(node),
		factory: naming.optionsName(node),
		key: naming.keyName(node),
		keyType: naming.keyTypeName(node),
	};
}
export type Hook = NonNullable<ReturnType<typeof resolveHook>>;
