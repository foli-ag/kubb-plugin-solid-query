/** @jsxImportSource @kubb/renderer-jsx */
import { defineTemplate } from "@kubb/kit";
import { HookFile } from "../components/HookFile";
import { Mutation, MutationKey, MutationOptions } from "../components/Mutation";
import type { PluginSolidQuery } from "../types";
import { resolveHook } from "./resolve";

export const mutationOperation = defineTemplate<PluginSolidQuery>({
	kind: "Operation",
	render(node, ctx) {
		const hook = resolveHook(node, ctx, "mutation");
		if (!hook) return null;
		return (
			<HookFile hook={hook}>
				<MutationKey hook={hook} />
				<MutationOptions hook={hook} />
				{hook.hooks && <Mutation hook={hook} />}
			</HookFile>
		);
	},
});
