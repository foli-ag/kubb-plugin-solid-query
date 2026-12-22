/** @jsxImportSource @kubb/renderer-jsx */
import { Function as Fn, Type } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function InfiniteQueryOptions({ hook: h }: { hook: Hook }) {
	const param = JSON.stringify(h.pageParam);
	return (
		<>
			<Type name="Page">{`NonNullable<Input["query"]>[${param}]`}</Type>
			<Type name="Next">{"GetNextPageParamFunction<Page, Data>"}</Type>
			<Fn
				name={h.factory}
				export
				params="input: Input, next: Next, scope?: string"
			>
				{`return defineOptions({
    queryKey: ${h.key}(input, scope),
    initialPageParam: input.query?.[${param}],
    getNextPageParam: next,
    queryFn: ({ pageParam, signal }) =>
      fetchData({ ...input, query: { ...input.query, [${param}]: pageParam } }, signal),
   })`}
			</Fn>
		</>
	);
}
export function InfiniteQuery({ hook: h }: { hook: Hook }) {
	return (
		<Fn
			name={h.hook}
			export
			params="input: () => Input, next: Next, scope?: () => string"
		>
			{`return useSolidInfiniteQuery(() => ${h.factory}(input(), next, scope?.()))`}
		</Fn>
	);
}
