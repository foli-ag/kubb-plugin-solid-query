/** @jsxImportSource @kubb/renderer-jsx */
import { defineTemplate } from "@kubb/kit";
import { Cache } from "../components/Cache";
import { HookFile } from "../components/HookFile";
import { Query } from "../components/Query";
import { QueryKey } from "../components/QueryKey";
import { QueryOptions } from "../components/QueryOptions";
import type { PluginSolidQuery } from "../types";
import { resolveHook } from "./resolve";

export const queryOperation = defineTemplate<PluginSolidQuery>({
	kind: "Operation",
	render(node, ctx) {
		const hook = resolveHook(node, ctx, "query");
		if (!hook) return null;
		return (
			<HookFile hook={hook}>
				<QueryKey hook={hook} />
				<QueryOptions hook={hook} />
				{hook.cache && <Cache hook={hook} />}
				{hook.hooks && <Query hook={hook} />}
			</HookFile>
		);
	},
});
