/** @jsxImportSource @kubb/renderer-jsx */
import { Function as Fn, Type } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function MutationKey({ hook: h }: { hook: Hook }) {
	return (
		<>
			<Fn name={h.key} export>{`return [${h.prefix}] as const`}</Fn>
			<Type name={h.keyType} export>{`ReturnType<typeof ${h.key}>`}</Type>
		</>
	);
}
export function MutationOptions({ hook: h }: { hook: Hook }) {
	return (
		<Fn name={h.factory} export>
			{`return defineOptions({mutationKey: ${h.key}(), mutationFn: fetchData})`}
		</Fn>
	);
}
export function Mutation({ hook: h }: { hook: Hook }) {
	return (
		<Fn
			name={h.hook}
			export
			params={
				'options?: () => Omit<MutationOptions<Data, Error, Input>, "mutationKey" | "mutationFn">'
			}
		>
			{`return useSolidMutation(() => ({ ...${h.factory}(), ...options?.() }))`}
		</Fn>
	);
}
