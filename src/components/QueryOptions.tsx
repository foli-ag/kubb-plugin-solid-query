/** @jsxImportSource @kubb/renderer-jsx */
import { Function as Fn } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function QueryOptions({ hook: h }: { hook: Hook }) {
	return (
		<Fn name={h.factory} export params={h.params + ", scope?: string"}>
			{`return defineOptions({
    queryKey: ${h.key}(input, scope),
    queryFn: ({ signal }) => fetchData(input, signal),
  })`}
		</Fn>
	);
}
