import { afterEach, expect, it, vi } from "vitest";
import { providerStatuses, resolveProviders } from "./index";
import { getBacktest } from "@/lib/services/analysis";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("keeps every feed local in explicit demo mode, including keyless quotes", async () => {
  vi.stubEnv("DEMO_ONLY", "true");
  const network = vi.fn(() => { throw new Error("Unexpected external request"); });
  vi.stubGlobal("fetch", network);
  for (const capability of ["bars", "quotes", "earnings", "news", "macro"] as const) {
    expect(resolveProviders(capability, ["yahoo", "fred", "finnhub"]).map(p => p.id)).toEqual(["demo"]);
  }
  expect(providerStatuses().filter(p => p.configured).map(p => p.id)).toEqual(["demo"]);
  const result = await getBacktest("trend-up", "QQQ", "5d");
  expect(result.meta.status).toBe("demo");
  expect(result.backtest.leakageChecksPassed).toBe(true);
  expect(network).not.toHaveBeenCalled();
});

it("rejects unsupported hourly windows before a provider is consulted", async () => {
  vi.stubEnv("DEMO_ONLY", "true");
  const { GET } = await import("@/app/api/analysis/backtest/route");
  const response = await GET(new Request("http://localhost/api/analysis/backtest?window=1h"));
  expect(response.status).toBe(400);
});
