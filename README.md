# @foliag/kubb-plugin-solid-query

Generate TypeScript options factories, cache keys and optional Solid hooks from OpenAPI. Uses Kubb's standalone Fetch functions. Generated code does not import the plugin or TanStack Start.

Tested with Kubb 5.42, plugin-ts 6.0, plugin-fetch 6.10, Solid 2.0.6 and TanStack Solid Query 6.0.0-rc.7. The example uses TanStack Start 2.0.0-rc.12. This is a local package, not an npm release.

## Use

Build this repository with `bun install --frozen-lockfile` and `bun run build`. Install the local directory as a dev dependency in your app alongside `kubb`, `@kubb/plugin-ts` and `@kubb/plugin-fetch`. The app needs Solid 2, @solidjs/web 2 and @tanstack/solid-query 6.

```ts
import { defineConfig } from "kubb/config"
import { pluginTs } from "@kubb/plugin-ts"
import { pluginFetch } from "@kubb/plugin-fetch"
import { pluginSolidQuery } from "@foliag/kubb-plugin-solid-query"

export default defineConfig({
  input: "./openapi.json",
  output: { path: "./src/api" },
  plugins: [
    pluginTs(),
    pluginFetch(),
    pluginSolidQuery({
      hooks: true,
      cache: true,
      infinite: { queryParam: "cursor" },
    }),
  ],
})
```

Run `bunx kubb generate`. Leave Fetch's `sdk` unset. GET operations produce queries; other HTTP methods produce mutations. Output defaults to the `queries/` directory, one file per operation with named barrel exports. Kubb's group, include, exclude and override options are supported. Single-file output is not supported.

## Consumption

```ts
// Loader: use a separate query client per SSR request.
await queryClient.ensureQueryData(getPetOptions({ path: { id: 1 } }))

// Component under QueryClientProvider: read signals inside accessors.
const pet = useGetPet(() => ({ path: { id: id() } }), () => ({
  select: data => data.name,
}))
const update = useUpdatePet(() => ({
  onSuccess: data => setGetPetQueryData(queryClient, { path: { id: data.id } }, data),
}))
update.mutate({ path: { id: 1 }, body: { id: 1, name: "Juno" } })
```

- Options and keys are always emitted. With the default `hooks: false`, use `useQuery(() => getPetOptions(input()))` and `useMutation(() => updatePetMutationOptions())` directly.
- `cache: true` adds `getPetQueryData`, `setGetPetQueryData` and `invalidateGetPet`. Invalidation is exact, not automatic. The key on the options factory also carries TanStack's data type.
- `infinite: { queryParam: "cursor" }` adds `listPetsInfiniteOptions(input, getNextPageParam)` for matching GETs. Supply the first cursor in the input query. Page keys are separate from regular queries.
- `scope: "pets-api"` prefixes all keys. For per-user or per-tenant data, pass a non-secret scope as the second argument of query factories or the third accessor of query hooks. Headers, cookies and client instances are not part of the key. Never put secrets in path/query parameters or scopes: keys may be dehydrated. Clear private data on sign-out.
- Fetch errors reject. Query cancellation forwards the signal. Empty query responses become null. Transport errors are typed as Error; narrow at runtime before reading HTTP-specific details.

## Development

```nu
nix develop -c bun install --frozen-lockfile
nix develop -c bun run check
nix develop -c bun run dev
```

The check builds the library, generates the pet fixture, builds the Start client and SSR bundles, checks types and runs Vitest. The example serves its own mock endpoints on 127.0.0.1:5193. Click **Next pet** to verify reactive refetching.

To test a trusted local schema without replacing the example, use `with-env {OPENAPI_INPUT: "./tests/local/openapi.json"} { nix develop -c bun run generate }` then `nix develop -c bunx tsc --noEmit`. The local output in `tests/local/generated/` is ignored by Git and cleaned on regeneration.
