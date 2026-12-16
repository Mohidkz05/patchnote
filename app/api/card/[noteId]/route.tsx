import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseId, publishedNote } from "@/lib/data";
import { barcode, contentsCount, shipDate, trackingNumber } from "@/lib/label";

/**
 * The share image: a 1200×630 shipping label for one published release.
 * Only saved, published notes render (docs/15: no raw query input), so this
 * URL can't be used to put arbitrary text under the Patchnote domain.
 * Edge-cached for a day; links carry ?v=<updatedAt> so edits bust the cache.
 */

const fonts = Promise.all([
  readFile(join(process.cwd(), "assets/fonts/BigShouldersStencil-ExtraBold.ttf")),
  readFile(join(process.cwd(), "assets/fonts/MartianMono-Medium.ttf")),
  readFile(join(process.cwd(), "assets/fonts/HankenGrotesk-Medium.ttf")),
]);

const KRAFT = "#c9a77c";
const STOCK = "#f4efe4";
const THERMAL = "#141414";
const SIGNAL = "#c2361a";
const RULE = `4px solid ${THERMAL}`;

function cellLabel(text: string) {
  return (
    <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, letterSpacing: 2 }}>
      {text}
    </div>
  );
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ noteId: string }> },
) {
  const id = parseId((await params).noteId);
  const row = id ? await publishedNote(id) : null;
  if (!row) return new Response("Not found", { status: 404 });

  const { note, project } = row;
  const [stencil, mono, sans] = await fonts;
  const date = shipDate(note.publishedAt ?? note.createdAt);
  const items = contentsCount(note.description);
  const bars = barcode(note.version + project.slug);
  const versionSize = note.version.length > 9 ? 150 : 196;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: KRAFT,
          padding: 36,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            background: STOCK,
            border: RULE,
            color: THERMAL,
            fontFamily: "Sans",
          }}
        >
          {/* Header row */}
          <div style={{ display: "flex", borderBottom: RULE }}>
            <div
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                padding: "18px 28px",
                fontFamily: "Stencil",
                fontSize: 40,
                letterSpacing: 3,
              }}
            >
              PATCHNOTE
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                padding: "0 28px",
                borderLeft: RULE,
                fontFamily: "Mono",
                fontSize: 20,
              }}
            >
              {trackingNumber(note.id, note.version)}
            </div>
          </div>

          {/* Version + stamp */}
          <div style={{ display: "flex", flex: 1, borderBottom: RULE }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                padding: "16px 28px 20px",
                minWidth: 0,
              }}
            >
              {cellLabel(`FROM ${project.name.toUpperCase().slice(0, 40)}`)}
              <div
                style={{
                  display: "flex",
                  fontFamily: "Stencil",
                  fontSize: versionSize,
                  lineHeight: 0.9,
                  marginTop: 8,
                }}
              >
                {note.version.toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: 38,
                  lineHeight: 1.15,
                  marginTop: 14,
                  maxWidth: 820,
                }}
              >
                {note.title.length > 70 ? note.title.slice(0, 68) + "…" : note.title}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 36px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  border: `6px solid ${SIGNAL}`,
                  color: SIGNAL,
                  fontFamily: "Stencil",
                  fontSize: 64,
                  letterSpacing: 4,
                  padding: "4px 22px",
                  transform: "rotate(-8deg)",
                }}
              >
                SHIPPED
              </div>
            </div>
          </div>

          {/* Data cells */}
          <div style={{ display: "flex", height: 118 }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", borderRight: RULE }}>
              {cellLabel("SHIP DATE")}
              <div style={{ display: "flex", fontFamily: "Mono", fontSize: 32, marginTop: 6 }}>{date}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 28px", borderRight: RULE }}>
              {cellLabel("CONTENTS")}
              <div style={{ display: "flex", fontFamily: "Mono", fontSize: 32, marginTop: 6 }}>
                {items} {items === 1 ? "CHANGE" : "CHANGES"}
              </div>
            </div>
            <div style={{ display: "flex", flex: 1, alignItems: "stretch", gap: 4, padding: "18px 28px" }}>
              {bars.map((w, i) => (
                <div
                  key={i}
                  style={{ display: "flex", width: w * 4, background: i % 2 === 0 ? THERMAL : STOCK }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Stencil", data: stencil, weight: 800, style: "normal" },
        { name: "Mono", data: mono, weight: 500, style: "normal" },
        { name: "Sans", data: sans, weight: 500, style: "normal" },
      ],
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
