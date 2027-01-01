import { expect, it } from "vitest";
import { getMarketSession } from "./market-clock";

it.each(["2026-07-03", "2027-01-01", "2027-03-26", "2027-06-18", "2027-12-24"])(
  "keeps %s closed throughout the holiday in New York", (date) => {
    for (const h of ["10", "15", "19", "23"]) {
      expect(getMarketSession(new Date(date + "T" + h + ":00:00Z"))).toMatchObject({
        session: "closed", isOpen: false, label: "Markets closed · holiday",
      });
    }
  }
);

it.each(["2026-11-27", "2026-12-24", "2027-11-26"])(
  "ends %s exactly at 1pm Eastern", (date) => {
    expect(getMarketSession(new Date(date + "T17:59:59Z")).isOpen).toBe(true);
    expect(getMarketSession(new Date(date + "T18:00:00Z")).isOpen).toBe(false);
  }
);

it("tracks the summer offset, weekend and the limits of the schedule", () => {
  expect(getMarketSession(new Date("2027-07-06T13:29:59Z")).session).toBe("pre");
  expect(getMarketSession(new Date("2027-07-06T13:30:00Z")).session).toBe("regular");
  expect(getMarketSession(new Date("2027-07-06T20:00:00Z")).session).toBe("post");
  expect(getMarketSession(new Date("2027-07-03T17:00:00Z")).session).toBe("closed");
  expect(getMarketSession(new Date("2028-01-04T16:00:00Z")).label).toBe("Schedule unavailable");
});
