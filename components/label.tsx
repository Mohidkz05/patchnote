import { barcode, contentsCount, shipDate, trackingNumber } from "@/lib/label";
import type { Note } from "@/db/schema";

/**
 * A release as a printed shipping label: the HTML twin of
 * /api/card/[noteId]. Responsive by container query, not viewport, so the
 * same label works in the hero, the changelog and the editor.
 */
export function ShippingLabel({
  note,
  projectName,
  slug,
  pressed = false,
  headingLevel = "h2",
}: {
  note: Pick<Note, "id" | "version" | "title" | "description" | "published" | "publishedAt" | "createdAt">;
  projectName: string;
  slug: string;
  /** Run the stamp-press motion (only right after publishing). */
  pressed?: boolean;
  headingLevel?: "h1" | "h2" | "h3";
}) {
  const Heading = headingLevel;
  const shipped = note.published;
  const items = contentsCount(note.description);
  const bars = barcode(note.version + slug);

  return (
    <article className="@container">
      <div className="bg-stock text-thermal border-thermal border-4">
        <div className="border-thermal flex items-stretch border-b-4">
          <span className="font-stencil flex flex-1 items-center px-4 py-2 text-xl font-extrabold tracking-[0.12em] @md:text-2xl">
            PATCHNOTE
          </span>
          <span className="border-thermal flex items-center border-l-4 px-4 font-mono text-[0.7rem] @md:text-xs">
            {trackingNumber(note.id, note.version)}
          </span>
        </div>

        <div className="border-thermal relative flex border-b-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1 px-4 pt-3 pb-4 @md:px-6">
            <span className="font-mono text-[0.68rem] tracking-[0.12em] @md:text-xs">
              FROM {projectName.toUpperCase()}
            </span>
            <span className="font-stencil text-[clamp(3rem,18cqi,7.5rem)] leading-[0.88] font-extrabold break-all">
              {note.version.toUpperCase()}
            </span>
            <Heading className="mt-1 max-w-[30ch] text-[clamp(1.1rem,4.4cqi,1.75rem)] leading-tight font-semibold text-balance">
              {note.title}
            </Heading>
          </div>
          <div className="flex items-center pr-4 @md:pr-8">
            {shipped ? (
              <span
                className={`border-signal text-signal font-stencil inline-block rotate-[-8deg] border-[5px] px-3 text-[clamp(1.5rem,7cqi,3rem)] leading-none font-extrabold tracking-[0.08em] ${pressed ? "stamp-press" : ""}`}
              >
                <span className="block py-1">SHIPPED</span>
              </span>
            ) : (
              <span className="border-muted text-muted font-stencil inline-block rotate-[-8deg] border-[3px] border-dashed px-3 text-[clamp(1.25rem,5.5cqi,2.25rem)] leading-none font-bold tracking-[0.08em]">
                <span className="block py-1">DRAFT</span>
              </span>
            )}
          </div>
        </div>

        <dl className="flex flex-wrap items-stretch font-mono">
          <div className="border-thermal flex flex-col justify-center border-r-4 px-4 py-2.5 @md:px-6">
            <dt className="text-[0.65rem] tracking-[0.12em]">{shipped ? "SHIP DATE" : "STATUS"}</dt>
            <dd className="text-sm @md:text-base">
              {shipped ? shipDate(note.publishedAt ?? note.createdAt) : "NOT SHIPPED"}
            </dd>
          </div>
          <div className="border-thermal flex flex-col justify-center px-4 py-2.5 @md:border-r-4 @md:px-6">
            <dt className="text-[0.65rem] tracking-[0.12em]">CONTENTS</dt>
            <dd className="text-sm @md:text-base">
              {items} {items === 1 ? "CHANGE" : "CHANGES"}
            </dd>
          </div>
          <div className="hidden min-h-14 min-w-0 flex-1 basis-0 items-stretch justify-end gap-[3px] overflow-hidden px-6 py-3 @md:flex" aria-hidden>
            {bars.map((w, i) => (
              <span
                key={i}
                className={i % 2 === 0 ? "bg-thermal shrink-0" : "shrink-0"}
                style={{ width: w * 3 }}
              />
            ))}
          </div>
        </dl>
      </div>
    </article>
  );
}
