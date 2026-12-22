/** @jsxImportSource @kubb/renderer-jsx */
import { defineTemplate } from "@kubb/kit";
import { HookFile } from "../components/HookFile";
import {
	InfiniteQuery,
	InfiniteQueryOptions,
} from "../components/InfiniteQuery";
import { QueryKey } from "../components/QueryKey";
import type { PluginSolidQuery } from "../types";
import { resolveHook } from "./resolve";

export const infiniteQueryOperation = defineTemplate<PluginSolidQuery>({
	kind: "Operation",
	render(node, ctx) {
		const hook = resolveHook(node, ctx, "infiniteQuery");
		if (!hook) return null;
		return (
			<HookFile hook={hook}>
				<QueryKey hook={hook} />
				<InfiniteQueryOptions hook={hook} />
				{hook.hooks && <InfiniteQuery hook={hook} />}
			</HookFile>
		);
	},
});
