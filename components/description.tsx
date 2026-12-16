import { descriptionBlocks } from "@/lib/release";

/** Release body: plain paragraphs and "- " lists. Rendered as text, never HTML. */
export function Description({ text }: { text: string }) {
  return (
    <div className="flex max-w-[65ch] flex-col gap-3 text-[1.05rem] leading-relaxed">
      {descriptionBlocks(text).map((b, i) =>
        b.kind === "p" ? (
          <p key={i}>{b.text}</p>
        ) : (
          <ul key={i} className="flex flex-col gap-1.5">
            {b.items.map((item, j) => (
              <li key={j} className="flex gap-3">
                <span aria-hidden className="bg-thermal mt-[0.6em] h-[3px] w-3 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
