import Link from "next/link";
import { cacheLife } from "next/cache";
import { ShippingLabel } from "@/components/label";
import { Arrow, buttonClass, Wordmark } from "@/components/ui";
import { publicChangelog } from "@/lib/data";

/**
 * Home (Persuade). The hero label is real: Patchnote's own latest release,
 * from its public changelog at /c/patchnote. Cached for an hour so the page
 * stays static.
 */
const SHOWCASE = "patchnote";
const GITHUB = "https://github.com/Mohidkz05/patchnote";

async function showcase() {
  "use cache";
  cacheLife("hours");
  try {
    return await publicChangelog(SHOWCASE);
  } catch (error) {
    // A database hiccup at build time must not fail the deploy; the page
    // renders without the showcase label until the cache refreshes.
    console.error("showcase unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}

const STEPS = [
  {
    n: "01",
    title: "Write it",
    body: "A version number, a title, and what changed. Lines starting with a dash become a list.",
  },
  {
    n: "02",
    title: "Ship it",
    body: "One click stamps it shipped and puts it on your project’s public changelog page.",
  },
  {
    n: "03",
    title: "Post it",
    body: "Every shipped release gets its own 1200 × 630 image, ready for X, LinkedIn or Discord.",
  },
];

export default async function Home() {
  const data = await showcase();
  const latest = data?.notes[0];

  return (
    <main className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 pt-3 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="flex items-center gap-5">
          {data && (
            <Link href={`/c/${SHOWCASE}`} className="hidden min-h-11 items-center font-semibold underline sm:inline-flex">
              Example changelog
            </Link>
          )}
          <Link href="/app" className="inline-flex min-h-11 items-center font-semibold underline">
            Your workspace
          </Link>
        </nav>
      </header>

      {/* Hero: the label is the argument */}
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:pt-16 lg:pb-24">
        <div className="flex flex-col gap-6">
          <h1 className="font-stencil text-[clamp(3.25rem,8vw,6rem)] leading-[0.86] font-extrabold tracking-[0.01em]">
            SHIP THE NEWS, NOT JUST THE CODE.
          </h1>
          <p className="text-kraft-ink max-w-[38ch] text-[clamp(1.1rem,1rem+0.4vw,1.3rem)] leading-relaxed font-medium">
            Write a release note in a minute. Patchnote turns it into a public
            changelog page and a ready-to-post image for every version.
          </p>
          <div className="flex flex-col items-start gap-3">
            <Link href="/app" className={`${buttonClass} min-h-14 px-7 text-lg`}>
              Start a changelog <Arrow />
            </Link>
            <span className="text-kraft-ink text-sm font-medium">
              No sign-up. Your workspace lives in this browser.
            </span>
          </div>
        </div>

        {latest && data ? (
          <figure className="flex flex-col gap-3">
            <ShippingLabel note={latest} projectName={data.project.name} slug={data.project.slug} headingLevel="h2" />
            <figcaption className="text-kraft-ink font-mono text-xs">
              PATCHNOTE’S OWN LATEST RELEASE ·{" "}
              <Link href={`/c/${SHOWCASE}`} className="text-thermal underline">
                SEE THE FULL CHANGELOG
              </Link>
            </figcaption>
          </figure>
        ) : null}
      </section>

      {/* How it ships: the manifest */}
      <section aria-labelledby="how-heading" className="bg-stock border-thermal border-y-4">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
          <h2 id="how-heading" className="font-stencil text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.9] font-extrabold">
            HOW A RELEASE SHIPS
          </h2>
          <ol className="border-thermal mt-10 grid border-t-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                className={`border-thermal flex flex-col gap-3 border-b-4 py-6 md:border-b-0 md:px-6 md:py-8 ${i > 0 ? "md:border-l-4" : "md:pl-0"}`}
              >
                <span className="font-mono text-sm" aria-hidden>
                  {s.n}
                </span>
                <h3 className="font-stencil text-3xl font-extrabold uppercase">{s.title}</h3>
                <p className="text-muted max-w-[34ch] text-lg leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The image, at its real size and ratio */}
      {latest && (
        <section aria-labelledby="image-heading" className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <div className="flex flex-col gap-4">
              <h2 id="image-heading" className="font-stencil text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.9] font-extrabold">
                THE IMAGE MAKES ITSELF.
              </h2>
              <p className="text-kraft-ink max-w-[36ch] text-lg leading-relaxed font-medium">
                This is the actual image generated for the release above. Paste
                its link into any post, and it updates when you edit the note.
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- a dynamic OG image; next/image would re-encode it */}
            <img
              src={`/api/card/${latest.id}?v=${latest.updatedAt.getTime()}`}
              alt={`Share image for ${data?.project.name} ${latest.version}: ${latest.title}`}
              width={1200}
              height={630}
              loading="lazy"
              className="border-thermal aspect-[1200/630] h-auto w-full border-4"
            />
          </div>
        </section>
      )}

      {/* Close */}
      <section className="bg-thermal text-stock">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-end md:justify-between">
          <h2 className="font-stencil text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.9] font-extrabold">
            SHIPPED SOMETHING? SAY SO.
          </h2>
          <Link href="/app" className="bg-stock text-thermal hover:bg-kraft border-stock inline-flex min-h-14 shrink-0 items-center gap-2 border-[3px] px-7 text-lg font-semibold transition-colors duration-100">
            Start a changelog <Arrow />
          </Link>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm sm:px-8">
        <span className="text-kraft-ink">
          Built with Next.js, Postgres (Neon) and Drizzle.
        </span>
        <a href={GITHUB} className="inline-flex min-h-11 items-center font-semibold underline">
          Source on GitHub
        </a>
      </footer>
    </main>
  );
}
