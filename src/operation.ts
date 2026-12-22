import { pascalCase } from "kubb/kit";

interface Operation {
	name: string;
	request: string;
	id: string;
	scope: string;
	query: boolean;
	hooks: boolean;
	cache: boolean;
	pageParam?: string;
	required: boolean;
	full: boolean;
}

export function renderOperation({
	name,
	request,
	id,
	scope,
	query,
	hooks,
	cache,
	pageParam,
	required,
	full,
}: Operation) {
	const symbols: { name: string; alias?: string; space?: "type" }[] = [];
	const sources: { code: string; name?: string }[] = [];
	function emit(name: string, signature: string) {
		sources.push({ name, code: "export function " + name + signature });
	}
	const suffix = query ? "Query" : "Mutation";
	const hook = "use" + pascalCase(name);
	const key = name + suffix + "Key";
	const factory = name + (query ? "Options" : "MutationOptions");
	const prefix = JSON.stringify(scope ? [scope, id] : [id]);
	const params = required ? "input: Input" : "input: Input = {}";
	const result = full ? ".data" : "";
	sources.push({
		code: `type Input = Omit<NonNullable<Parameters<typeof ${request}>[0]>, "throwOnError"${query ? ' | "signal"' : ""}>`,
	});
	if (query) {
		symbols.push({ name: "queryOptions", alias: "defineQuery" });
		emit(
			key,
			`(${params}, scope?: string) {
  const { baseURL, path, query, params } = input
  return [${prefix.slice(1, -1)}, { baseURL, path, query, params, scope }] as const
}`,
		);
		sources.push({
			code: `async function fetchData(input: Input, signal: AbortSignal) {
  const result = await ${request}({ ...input, signal, throwOnError: true })
  return result${result} ?? null
}`,
		});
		emit(
			factory,
			`(${params}, scope?: string) {
  return defineQuery({
    queryKey: ${key}(input, scope),
    queryFn: ({ signal }) => fetchData(input, signal),
  })
}`,
		);
		if (hooks || cache || pageParam)
			sources.push({
				code: "type Data = Awaited<ReturnType<typeof fetchData>>",
			});
		if (cache) {
			symbols.push(
				{ name: "QueryClient", space: "type" },
				{ name: "Updater", space: "type" },
			);
			emit(
				name + "QueryData",
				`(client: QueryClient, ${params}, scope?: string) {
  return client.getQueryData(${factory}(input, scope).queryKey)
}`,
			);
			emit(
				"set" + pascalCase(name) + "QueryData",
				`(client: QueryClient, input: Input, update: Updater<Data | undefined, Data | undefined>, scope?: string) {
  return client.setQueryData(${factory}(input, scope).queryKey, update)
}`,
			);
			emit(
				"invalidate" + pascalCase(name),
				`(client: QueryClient, ${params}, scope?: string) {
  return client.invalidateQueries({ queryKey: ${key}(input, scope), exact: true })
}`,
			);
		}
		if (pageParam) {
			const param = JSON.stringify(pageParam);
			const infiniteKey = name + "InfiniteQueryKey";
			const infiniteFactory = name + "InfiniteOptions";
			symbols.push(
				{ name: "infiniteQueryOptions" },
				{ name: "GetNextPageParamFunction", space: "type" },
			);
			sources.push({
				code: `type Page = NonNullable<Input["query"]>[${param}]
type Next = GetNextPageParamFunction<Page, Data>`,
			});
			emit(
				infiniteKey,
				`(${params}, scope?: string) {
  return [...${key}(input, scope), "infinite"] as const
}`,
			);
			emit(
				infiniteFactory,
				`(input: Input, next: Next, scope?: string) {
  return infiniteQueryOptions({
    queryKey: ${infiniteKey}(input, scope),
    initialPageParam: input.query?.[${param}],
    getNextPageParam: next,
    queryFn: ({ pageParam, signal }) =>
      fetchData({ ...input, query: { ...input.query, [${param}]: pageParam } }, signal),
  })
}`,
			);
			if (hooks) {
				symbols.push({ name: "useInfiniteQuery" });
				emit(
					hook + "Infinite",
					`(input: () => Input, next: Next, scope?: () => string) {
  return useInfiniteQuery(() => ${infiniteFactory}(input(), next, scope?.()))
}`,
				);
			}
		}
		if (hooks) {
			symbols.push(
				{ name: "useQuery", alias: "useSolidQuery" },
				{ name: "QueryOptions", space: "type" },
			);
			sources.push({ code: `type Key = ReturnType<typeof ${key}>` });
			emit(
				hook,
				`<T = Data>(
  input: () => Input${required ? "" : " = () => ({})"},
  options?: () => Omit<QueryOptions<Data, Error, T, Key>, "queryKey" | "queryFn">,
  scope?: () => string,
) {
  return useSolidQuery<Data, Error, T, Key>(() => {
    const { queryKey, queryFn } = ${factory}(input(), scope?.())
    return { ...options?.(), queryKey, queryFn }
  })
}`,
			);
		}
	} else {
		symbols.push({ name: "mutationOptions" });
		emit(
			key,
			`() {
  return ${prefix} as const
}`,
		);
		emit(
			factory,
			`() {
  return mutationOptions({
    mutationKey: ${key}(),
    mutationFn: async (input: Input) => {
      const result = await ${request}({ ...input, throwOnError: true })
      return result${result}
    },
  })
}`,
		);
		if (hooks) {
			symbols.push(
				{ name: "useMutation", alias: "useSolidMutation" },
				{ name: "MutationOptions", space: "type" },
			);
			sources.push({
				code: `type Data = Awaited<ReturnType<typeof ${request}<true>>>${full ? '["data"]' : ""}`,
			});
			emit(
				hook,
				`(options?: () => Omit<MutationOptions<Data, Error, Input>, "mutationKey" | "mutationFn">) {
  return useSolidMutation(() => ({ ...${factory}(), ...options?.() }))
}`,
			);
		}
	}
	return { symbols, sources };
}
