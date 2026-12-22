# Solid Query plugin options

Register a Kubb client and a types provider before `pluginSolidQuery()`. The [example configuration](../kubb.config.ts) uses Fetch and the [second fixture](../tests/axios.config.ts) uses Axios.

| Option | Default | Effect |
| --- | --- | --- |
| `output` | `{ path: "hooks", barrel: { type: "named" } }` | One file per variant. Directory mode only. |
| `client` | Auto-detect | Select `fetch`, `axios`, `ky` or `client`. Required with multiple registered clients. |
| `returnType` | `"data"` | Use `"full"` to keep the client result, including response metadata. Requires a client that returns full results. |
| `query.methods` | GET, QUERY | Methods treated as queries. Takes precedence over mutations. |
| `mutation.methods` | POST, PUT, PATCH, DELETE | Methods treated as mutations. |
| `query.importPath`, `mutation.importPath` | `@tanstack/solid-query` | Module to import the runtime helpers and types from. |
| `hooks` | `false` | Generate Solid hooks in addition to key and options factories. |
| `infinite` | `false` | Set `{ queryParam: "cursor" }` to generate infinite queries for matching operations. |
| `cache` | `false` | Emit cache readers, writers and exact invalidation for ordinary queries. |
| `scope` | Empty | Prefix every key with a fixed namespace. |
| `queryKey`, `mutationKey` | Operation ID | Functions returning a JSON-serializable key prefix at generation time. |
| `resolver` | `resolverSolidQuery` | Patch naming rules for queries, infinite queries or mutations. |

Use `query: false` or `mutation: false` to disable a family. Kubb handles `include`, `exclude`, `override`, `group` and `macros`. Excluding an operation from the selected client also excludes its helpers.

```ts
pluginSolidQuery({
  client: "fetch",
  query: { methods: ["GET", "POST"] },
  queryKey: ({ node }) => [node.method, node.path],
  override: [{ type: "operationId", pattern: "getPet", options: { hooks: true } }],
})
```

The prefix is followed by the request identity, including the body for POST queries. Infinite keys include an extra marker. Do not treat operations that send credentials as queries: keys can be serialized during SSR.

## Migrating from the initial revision

Regenerate into a clean output directory. The default directory changed from `queries/` to `hooks/`. Files now use the hook name, such as `useGetPet.ts`. Import from the barrel to avoid depending on filenames.

| Before | Now |
| --- | --- |
| `getPetOptions` | `getPetQueryOptions` |
| `listPetsInfiniteOptions` | `listPetsInfiniteQueryOptions` |
| `queries/listPets.ts` | `hooks/useListPets.ts` and `hooks/useListPetsInfinite.ts` |

The previous barrel path and factory names can be retained with:

```ts
pluginSolidQuery({
  output: { path: "queries", barrel: { type: "named" } },
  resolver: {
    query: { optionsName(node) { return this.name(node.operationId) + "Options" } },
    infiniteQuery: { optionsName(node) { return this.name(node.operationId) + "InfiniteOptions" } },
  },
})
```

The infinite marker moved before the request identity. Discard persisted infinite-query entries from the initial revision. Methods outside the defaults above are now skipped unless explicitly configured.
