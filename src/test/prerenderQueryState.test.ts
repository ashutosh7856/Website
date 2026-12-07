import { describe, expect, it } from "vitest";
import { QueryClient, QueryObserver, dehydrate, hydrate } from "@tanstack/react-query";
import { shouldSaveQuery } from "@/lib/prerenderSnapshot";

/**
 * The prerender no longer copies snapshot-seeded queries into the HTML. That is
 * only safe if the browser's first render is the same either way: the result a
 * component reads from a query hydrated from the old saved state must equal the
 * one it reads from a query built from initialData alone.
 */

const SEED = [{ id: "a", title: "First" }, { id: "b", title: "Second" }];
const KEY = ["blogs", "list"];
const seeded = (queryFn: () => Promise<unknown>) => ({
  queryKey: KEY,
  queryFn,
  retry: false,
  initialData: SEED,
  initialDataUpdatedAt: 0,
});

/** What a component's first render reads (same fields useQuery exposes). */
function firstRender(client: QueryClient) {
  const options = client.defaultQueryOptions(seeded(() => new Promise(() => {})));
  // What useQuery sets before reading its first result.
  options._optimisticResults = "optimistic";
  const r = new QueryObserver(client, options).getOptimisticResult(options);
  return {
    data: r.data,
    status: r.status,
    isError: r.isError,
    isLoading: r.isLoading,
    isPending: r.isPending,
    isSuccess: r.isSuccess,
    isFetching: r.isFetching,
    isStale: r.isStale,
    dataUpdatedAt: r.dataUpdatedAt,
    failureCount: r.failureCount,
    failureReason: r.failureReason,
  };
}

describe("prerender query state", () => {
  it("does not save a snapshot-seeded query whose blocked fetch failed", async () => {
    const prerender = new QueryClient();
    await prerender.fetchQuery(seeded(() => Promise.reject(new Error("blocked")))).catch(() => {});
    const query = prerender.getQueryCache().find({ queryKey: KEY })!;
    expect(query.state.status).toBe("error");
    expect(query.state.data).toEqual(SEED);
    expect(shouldSaveQuery(query.state)).toBe(false);

    // Old behaviour: saved and hydrated. New behaviour: rebuilt from initialData.
    const saved = JSON.parse(JSON.stringify(dehydrate(prerender, { shouldDehydrateQuery: () => true })));
    const hydrated = new QueryClient();
    hydrate(hydrated, saved);
    const fresh = new QueryClient();

    expect(firstRender(fresh)).toEqual(firstRender(hydrated));
  });

  it("still saves fetched data and failures with nothing to show", () => {
    expect(shouldSaveQuery({ status: "success", dataUpdatedAt: 123, data: [] })).toBe(true);
    expect(shouldSaveQuery({ status: "error", dataUpdatedAt: 0, data: undefined })).toBe(true);
    expect(shouldSaveQuery({ status: "error", dataUpdatedAt: 123, data: [] })).toBe(true);
    expect(shouldSaveQuery({ status: "success", dataUpdatedAt: 0, data: SEED })).toBe(false);
    expect(shouldSaveQuery({ status: "pending", dataUpdatedAt: 0, data: undefined })).toBe(false);
  });
});
