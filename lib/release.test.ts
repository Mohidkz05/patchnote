import { describe, expect, it } from "vitest";
import {
  descriptionBlocks,
  normaliseVersion,
  parseNote,
  parseProjectName,
  versionAnchor,
} from "./release";
import { randomId, sha256Hex, sessionToken } from "./ids";

function form(fields: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

describe("normaliseVersion", () => {
  it("adds a leading v", () => {
    expect(normaliseVersion("1.4.0")).toBe("v1.4.0");
    expect(normaliseVersion("v2.0.0-beta.1")).toBe("v2.0.0-beta.1");
  });

  it("rejects things that are not versions", () => {
    for (const bad of ["1.4", "v01.2.3", "latest", "1.2.3; drop table", ""])
      expect(normaliseVersion(bad), bad).toBeNull();
  });
});

describe("parseNote", () => {
  it("accepts a valid release and tidies whitespace", () => {
    const r = parseNote(
      form({ version: " 1.2.0 ", title: "Dark   mode", description: "a\r\n\n\n\nb" }),
    );
    expect(r).toEqual({
      ok: true,
      value: { version: "v1.2.0", title: "Dark mode", description: "a\n\nb" },
    });
  });

  it("reports every invalid field at once", () => {
    const r = parseNote(form({ version: "soon", title: "", description: " " }));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["description", "title", "version"]);
  });

  it("caps lengths", () => {
    const r = parseNote(
      form({ version: "1.0.0", title: "x".repeat(121), description: "ok" }),
    );
    expect(r.ok).toBe(false);
  });
});

describe("parseProjectName", () => {
  it("requires a short name", () => {
    expect(parseProjectName(form({ name: "  Acme  " }))).toEqual({ ok: true, value: "Acme" });
    expect(parseProjectName(form({ name: "" })).ok).toBe(false);
    expect(parseProjectName(form({ name: "x".repeat(61) })).ok).toBe(false);
  });
});

describe("descriptionBlocks", () => {
  it("groups dash lines into a list", () => {
    expect(descriptionBlocks("Intro\n- one\n* two\n\nOutro")).toEqual([
      { kind: "p", text: "Intro" },
      { kind: "ul", items: ["one", "two"] },
      { kind: "p", text: "Outro" },
    ]);
  });
});

describe("ids", () => {
  it("makes url-safe ids of the requested length", () => {
    const id = randomId(10);
    expect(id).toMatch(/^[0-9a-hjkmnp-tv-z]{10}$/);
    expect(randomId(10)).not.toBe(id);
  });

  it("hashes session tokens to 64 hex chars", async () => {
    const token = sessionToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("anchors versions", () => {
    expect(versionAnchor("v1.2.0-beta.1")).toBe("v1-2-0-beta-1");
  });
});

import { barcode, contentsCount, shipDate, trackingNumber } from "./label";

describe("label helpers", () => {
  it("draws a stable barcode per seed", () => {
    expect(barcode("v1.2.0")).toEqual(barcode("v1.2.0"));
    expect(barcode("v1.2.0")).not.toEqual(barcode("v1.2.1"));
    expect(barcode("x").every((w) => w >= 1 && w <= 3)).toBe(true);
  });

  it("formats ship dates in UTC", () => {
    expect(shipDate(new Date("2026-12-16T23:30:00Z"))).toBe("16 DEC 2026");
  });

  it("counts bullet items, else lines", () => {
    expect(contentsCount("Intro\n- a\n- b")).toBe(2);
    expect(contentsCount("one\ntwo\n\nthree")).toBe(3);
  });

  it("builds a tracking number", () => {
    expect(trackingNumber(42, "v2.4.0")).toBe("PN-00042-240");
  });
});
