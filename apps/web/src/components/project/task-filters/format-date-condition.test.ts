import { createInstance } from "i18next";
import { expect, it } from "vite-plus/test";
import english from "@i18n/en-US.json";
import { formatDateCondition } from "./format-date-condition";

it("shows both chosen dates and the comparison in chip labels", async () => {
  const i18n = createInstance();
  await i18n.init({
    lng: "en-US",
    resources: { "en-US": english },
  });
  const t = i18n.getFixedT("en-US");
  expect(formatDateCondition("exact:2026-10-15", t)).toBe("On Oct 15, 2026");
  expect(formatDateCondition("before:2026-10-15", t)).toBe(
    "Before Oct 15, 2026",
  );
  expect(formatDateCondition("after:2026-10-15", t)).toBe("After Oct 15, 2026");
  expect(formatDateCondition("range:2026-10-01:2026-10-15", t)).toBe(
    "Oct 1, 2026 – Oct 15, 2026",
  );
});
