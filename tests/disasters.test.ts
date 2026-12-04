import { describe, expect, it } from "vitest";
import { disasterFor, disasterRecipients, disasters, getDisaster } from "@/lib/disasters";
import { allRecipients, isClosed, recipients } from "@/lib/recipients";

describe("disaster guides", () => {
  it("only reference listed recipients", () => {
    // Closed appeals stay referenced but drop out of the list on their own.
    const bySlug = new Map(allRecipients.map((r) => [r.slug, r]));
    for (const d of disasters) {
      for (const s of d.recipientSlugs) expect(bySlug.has(s), `${d.slug} -> ${s}`).toBe(true);
      const open = d.recipientSlugs.filter((s) => !isClosed(bySlug.get(s)!));
      expect(disasterRecipients(d).length).toBe(open.length);
    }
  });

  it("have unique slugs and both languages", () => {
    expect(new Set(disasters.map((d) => d.slug)).size).toBe(disasters.length);
    for (const d of disasters) {
      for (const f of [d.name, d.area, d.summary, ...d.body]) {
        expect(f.ja.trim()).not.toBe("");
        expect(f.en.trim()).not.toBe("");
      }
    }
  });

  it("cover every domestic emergency appeal", () => {
    for (const r of recipients.filter((x) => x.emergency && x.region === "japan" && !x.sample)) {
      expect(disasterFor(r.slug), r.slug).toBeDefined();
    }
  });

  it("finds guides by slug", () => {
    expect(getDisaster("kumamoto-2026-earthquake")?.active).toBe(true);
    expect(getDisaster("nope")).toBeUndefined();
  });
});

describe("home campaigns", () => {
  it("feature Kumamoto and Chiba with picks from their own recipients", () => {
    const featured = disasters.filter((d) => d.campaign);
    expect(featured.map((d) => d.slug)).toEqual(["kumamoto-2026-earthquake", "chiba-2026-flood"]);
    for (const d of featured) {
      for (const p of d.campaign!.picks) {
        expect(d.recipientSlugs).toContain(p.slug);
        expect(allRecipients.find((r) => r.slug === p.slug)?.payment.mode).toBe("external");
      }
    }
  });
});
