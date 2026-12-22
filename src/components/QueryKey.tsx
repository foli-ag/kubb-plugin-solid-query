/** @jsxImportSource @kubb/renderer-jsx */
import { Function as Fn, Type } from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function QueryKey({ hook: h }: { hook: Hook }) {
	return (
		<>
			<Fn name={h.key} export params={h.params + ", scope?: string"}>
				{`const { baseURL, path, query, params, body } = input
    return [${h.prefix ? h.prefix + ", " : ""}{ baseURL, path, query, params, body, scope }] as const`}
			</Fn>
			<Type name={h.keyType} export>{`ReturnType<typeof ${h.key}>`}</Type>
		</>
	);
}
