/** @jsxImportSource @kubb/renderer-jsx */
import {
	File,
	Function as Fn,
	type KubbReactNode,
	Type,
} from "@kubb/renderer-jsx";
import type { Hook } from "../templates/resolve";

export function HookFile({
	hook: h,
	children,
}: {
	hook: Hook;
	children: KubbReactNode;
}) {
	const mutation = h.variant === "mutation";
	const infinite = h.variant === "infiniteQuery";
	const kind = mutation ? "Mutation" : infinite ? "InfiniteQuery" : "Query";
	const imports = [
		{
			name: kind[0].toLowerCase() + kind.slice(1) + "Options",
			alias: "defineOptions",
		},
	];
	const types: string[] = [];
	if (h.hooks) {
		imports.push({ name: "use" + kind, alias: "useSolid" + kind });
		if (!infinite) types.push(kind + "Options");
	}
	if (infinite) types.push("GetNextPageParamFunction");
	if (h.cache && h.variant === "query") types.push("QueryClient", "Updater");
	return (
		<File {...h.file}>
			<File.Import
				names={[{ name: h.client.name, alias: "request" }]}
				root={h.file.path}
				path={h.client.path}
			/>
			<File.Import
				names={[
					...imports,
					...types.map((name) => ({ name, space: "type" as const })),
				]}
				path={h.importPath}
			/>
			<Type name="Input">{`Omit<NonNullable<Parameters<typeof request>[0]>, "throwOnError"${mutation ? "" : ' | "signal"'}>`}</Type>
			<Fn
				name="fetchData"
				async
				params={mutation ? "input: Input" : "input: Input, signal: AbortSignal"}
			>
				{`const result = await request({ ...input, ${mutation ? "" : "signal, "}throwOnError: true })
   return result${h.client.unwrap ? ".data" : ""}${mutation ? "" : " ?? null"}`}
			</Fn>
			{(h.hooks || infinite || (!mutation && h.cache)) && (
				<Type name="Data">{"Awaited<ReturnType<typeof fetchData>>"}</Type>
			)}
			{children}
		</File>
	);
}
