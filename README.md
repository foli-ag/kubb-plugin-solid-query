<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/banner-dark.webp">
  <img alt="@foliag/kubb-plugin-solid-query — OpenAPI to TanStack Query for Solid 2" src=".github/banner-light.webp">
</picture>

# @foliag/kubb-plugin-solid-query

A [Kubb](https://kubb.dev) plugin that turns OpenAPI operations into typed [TanStack Query](https://tanstack.com/query) options for [Solid 2](https://www.solidjs.com/). A route loader and a component can share the same request and cache key.

```tsx
import { useQuery } from "@tanstack/solid-query"
import { getPetQueryOptions } from "./api/hooks"

function PetName(props: { id: number }) {
  const pet = useQuery(() => getPetQueryOptions({ path: { id: props.id } }))
  return <h1>{pet.data.name}</h1>
}
```

When `props.id` changes, Solid evaluates the options again. TanStack Query switches cache entries and can cancel the previous request. The generated code calls the registered Kubb client directly. It does not import this plugin or require TanStack Start.

## Try the example

The [TanStack Start example](example/src/routes/index.tsx) serves its own mock API. It loads the first pet on the server and hydrates the query cache in the browser. Choose **Next pet** to switch between Juno and Pico.

```sh
git clone https://github.com/foli-ag/kubb-plugin-solid-query.git
cd kubb-plugin-solid-query
bun install --frozen-lockfile
bun run dev
```

Open [127.0.0.1:5193](http://127.0.0.1:5193). With Nix, enter `nix develop` before running the Bun commands.

## Add it to an app

The plugin is not published to npm yet. Run `bun run build` in the clone, then install it from your Solid 2 app. Adjust the relative path if the repositories are not siblings.

```sh
bun add -d ../kubb-plugin-solid-query kubb@5.42.0 @kubb/plugin-ts@6.0.15 @kubb/plugin-fetch@6.10.1
bun add @tanstack/solid-query@6.0.0-rc.7
```

Register the plugin after Fetch in `kubb.config.ts`:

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

Run `bunx kubb generate`. The plugin writes a named index and one file per query or mutation under `src/api/hooks`. Infinite queries get their own file. Use standalone client functions, not `sdk` mode. See [configuration](docs/options.md) for client selection, key transforms, naming and migration from the first revision.

## What gets generated

For the [pet API](tests/pets.json), `pluginSolidQuery()` generates keys and options. The other helpers are opt-in.

| Operation | Always generated | With `hooks: true` |
| --- | --- | --- |
| `GET /pets/{id}` | `getPetQueryKey`, `getPetQueryOptions` | `useGetPet` |
| `GET /pets` | `listPetsQueryKey`, `listPetsQueryOptions` | `useListPets` |
| `PATCH /pets/{id}` | `updatePetMutationKey`, `updatePetMutationOptions` | `useUpdatePet` |
| `DELETE /pets/{id}` | `deletePetMutationKey`, `deletePetMutationOptions` | `useDeletePet` |

By default GET and QUERY become queries. POST, PUT, PATCH and DELETE become mutations. Failed requests reject, and empty query responses become `null` rather than `undefined`.

### Share a query with a loader

```ts
await queryClient.ensureQueryData(getPetQueryOptions({ path: { id: 1 } }))
```

Create a separate `QueryClient` for each server request. The [example router](example/src/router.tsx) connects that client to TanStack Start. In a component under `QueryClientProvider`, pass accessors for both the request and its options:

```ts
const name = useGetPet(
  () => ({ path: { id: props.id } }),
  () => ({ select: pet => pet.name }),
)
```

### Update the cache after a mutation

With `cache: true`, each GET operation gets a typed reader, writer and exact invalidation helper. Mutations do not guess which queries to invalidate.

```ts
const update = useUpdatePet(() => ({
  onSuccess(pet) {
    setGetPetQueryData(queryClient, { path: { id: pet.id } }, pet)
  },
}))

update.mutate({ path: { id: 1 }, body: { id: 1, name: "Juno" } })
```

Use `getPetQueryData(queryClient, input)` to read the cached value or `invalidateGetPet(queryClient, input)` to mark that entry stale.

### Load another page

With `infinite: { queryParam: "cursor" }`, GET operations that declare `cursor` get a separate infinite query key and options factory. You decide how to find the next cursor. For an API that uses the last pet’s ID:

```ts
const pets = useListPetsInfinite(
  () => ({}),
  page => page.length ? String(page[page.length - 1].id) : undefined,
)
```

Pass the first cursor in `input.query` if the server requires one. Without generated hooks, use `listPetsInfiniteQueryOptions(input, getNextPageParam)`.

### Keep user data separate

`scope: "pets-api"` prefixes all keys at generation time. For data that varies by tenant, pass a non-secret identifier as the second argument to a query factory or the third accessor to a query hook. Headers, cookies and client instances are not part of the key.

```ts
getPetQueryOptions({ path: { id: 1 } }, tenantId)
```

Keys can appear in dehydrated HTML. Keep secrets out of URLs, parameters, query request bodies and scopes. Clear private cache entries on sign-out.

## Development

`bun run check` builds the plugin, generates Fetch and Axios fixtures, builds the Start client and server bundles, checks TypeScript inference and runs Vitest. The example pins Solid 2.0.6, TanStack Solid Query 6.0.0-rc.7 and TanStack Start 2.0.0-rc.12.

To check a different OpenAPI document, build the plugin, set `OPENAPI_INPUT` to the document path and run `bun run generate`, then `bunx tsc --noEmit`. The [development config](kubb.config.ts) writes that client to `tests/local/generated/`, which Git ignores, instead of replacing the example.

## License

[MIT](LICENSE)
