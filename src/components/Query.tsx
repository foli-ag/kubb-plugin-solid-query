/** @jsxImportSource @kubb/renderer-jsx */
import { Function as Fn } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function Query({ hook: h }: { hook: Hook }) {
	return (
		<Fn
			name={h.hook}
			export
			generics="T = Data"
			params={`input: () => Input${h.required ? "" : " = () => ({})"},
  options?: () => Omit<QueryOptions<Data, Error, T, ${h.keyType}>, "queryKey" | "queryFn">,
  scope?: () => string`}
		>
			{`return useSolidQuery<Data, Error, T, ${h.keyType}>(() => {
    const { queryKey, queryFn } = ${h.factory}(input(), scope?.())
    return { ...options?.(), queryKey, queryFn }
  })`}
		</Fn>
	);
}
