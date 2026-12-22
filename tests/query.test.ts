import {
	dehydrate,
	hydrate,
	MutationObserver,
	QueryClient,
} from "@tanstack/solid-query";
import { afterEach, expect, expectTypeOf, it, vi } from "vitest";
import {
	getPetQueryData,
	getPetQueryKey,
	getPetQueryOptions,
	healthQueryOptions,
	invalidateGetPet,
	listPetsInfiniteQueryOptions,
	listPetsQueryOptions,
	setGetPetQueryData,
	updatePetMutationOptions,
} from "./generated/hooks";
import type { Pet } from "./generated/types/Pet";

const input = { baseURL: "https://pets.invalid", path: { id: 42 } };
const pet = { id: 42, name: "Juno" };
afterEach(() => {
	vi.unstubAllGlobals();
});

it("shares the loader result across hydration and isolates scopes", async () => {
	const fetch = vi.fn(async (_request: Request) => Response.json(pet));
	vi.stubGlobal("fetch", fetch);
	const server = new QueryClient();
	const options = getPetQueryOptions(input);
	expect(await server.ensureQueryData(options)).toEqual(pet);
	expect(fetch.mock.calls[0][0].url).toBe("https://pets.invalid/pets/42");
	const browser = new QueryClient();
	hydrate(browser, JSON.parse(JSON.stringify(dehydrate(server))));
	expect(await browser.ensureQueryData(getPetQueryOptions(input))).toEqual(pet);
	expect(fetch).toHaveBeenCalledTimes(1);
	expectTypeOf(browser.getQueryData(options.queryKey)).toEqualTypeOf<
		Pet | undefined
	>();
	expect(browser.getQueryData(getPetQueryKey(input, "other"))).toBeUndefined();
	expect(getPetQueryKey(input)).not.toEqual(
		getPetQueryKey({ ...input, path: { id: 43 } }),
	);
	expect(listPetsQueryOptions().queryKey).not.toEqual(
		listPetsQueryOptions({ query: { cursor: "next" } }).queryKey,
	);
	expect(healthQueryOptions().queryKey[0]).toBe("health");
});
it("writes typed data and invalidates only the selected entry", async () => {
	const client = new QueryClient();
	setGetPetQueryData(client, input, pet);
	setGetPetQueryData(
		client,
		input,
		(previous) => previous && { ...previous, name: "Pico" },
	);
	expect(getPetQueryData(client, input)?.name).toBe("Pico");
	await invalidateGetPet(client, input);
	expect(client.getQueryState(getPetQueryKey(input))?.isInvalidated).toBe(true);
});
it("injects the cursor and keeps infinite data separate", async () => {
	const fetch = vi.fn(async (_request: Request) => Response.json([pet]));
	vi.stubGlobal("fetch", fetch);
	const client = new QueryClient();
	const options = listPetsInfiniteQueryOptions(
		{ baseURL: input.baseURL },
		() => "next",
	);
	const result = await client.fetchInfiniteQuery({ ...options, pages: 2 });
	expect(result.pages).toEqual([[pet], [pet]]);
	expect(fetch.mock.calls[1][0].url).toBe(
		"https://pets.invalid/pets?cursor=next",
	);
	expect(
		client.getQueryData(
			listPetsQueryOptions({ baseURL: input.baseURL }).queryKey,
		),
	).toBeUndefined();
});
it("rejects unsuccessful responses", async () => {
	vi.stubGlobal("fetch", async () =>
		Response.json("not found", { status: 404 }),
	);
	await expect(
		new QueryClient().fetchQuery(getPetQueryOptions(input)),
	).rejects.toMatchObject({ status: 404 });
});
it("forwards query cancellation to Fetch", async () => {
	const started = Promise.withResolvers<Request>();
	vi.stubGlobal("fetch", (request: Request) => {
		started.resolve(request);
		return new Promise((_resolve, reject) =>
			request.signal.addEventListener("abort", () =>
				reject(request.signal.reason),
			),
		);
	});
	const client = new QueryClient();
	const promise = client
		.fetchQuery(getPetQueryOptions(input))
		.catch((error) => error);
	const request = await started.promise;
	await client.cancelQueries();
	await promise;
	expect(request.signal.aborted).toBe(true);
});
it("passes mutation variables at execution time", async () => {
	const fetch = vi.fn(async (_request: Request) => Response.json(pet));
	vi.stubGlobal("fetch", fetch);
	const observer = new MutationObserver(
		new QueryClient(),
		updatePetMutationOptions(),
	);
	expect(await observer.mutate({ ...input, body: pet })).toEqual(pet);
	const request = fetch.mock.calls[0][0];
	expect(request.method).toBe("PATCH");
	expect(await request.json()).toEqual(pet);
});
