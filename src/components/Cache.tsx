/** @jsxImportSource @kubb/renderer-jsx */

import { casing } from "@kubb/kit";
import { Function as Fn } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function Cache({ hook: h }: { hook: Hook }) {
	const params = "client: QueryClient, " + h.params + ", scope?: string";
	const name = casing.capitalize(h.base);
	return (
		<>
			<Fn name={h.base + "QueryData"} params={params} export>
				{`return client.getQueryData(${h.factory}(input, scope).queryKey)`}
			</Fn>
			<Fn
				name={"set" + name + "QueryData"}
				params="client: QueryClient, input: Input, update: Updater<Data | undefined, Data | undefined>, scope?: string"
				export
			>
				{`return client.setQueryData(${h.factory}(input, scope).queryKey, update)`}
			</Fn>
			<Fn name={"invalidate" + name} params={params} export>
				{`return client.invalidateQueries({ queryKey: ${h.key}(input, scope), exact: true })`}
			</Fn>
		</>
	);
}
