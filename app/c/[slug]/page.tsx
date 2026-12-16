import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Description } from "@/components/description";
import { ShippingLabel } from "@/components/label";
import { Wordmark } from "@/components/ui";
import { publicChangelog } from "@/lib/data";
import { versionAnchor } from "@/lib/release";

export async function generateMetadata({
  params,
}: PageProps<"/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await publicChangelog(slug);
  if (!data) return { title: "Changelog not found" };
  const latest = data.notes[0];
  return {
    title: `${data.project.name} changelog`,
    description: latest
      ? `${data.project.name} ${latest.version}: ${latest.title}`
      : `Release notes for ${data.project.name}.`,
    openGraph: latest
      ? { images: [`/api/card/${latest.id}?v=${latest.updatedAt.getTime()}`] }
      : undefined,
    twitter: latest ? { card: "summary_large_image" } : undefined,
  };
}

export default function ChangelogPage({ params }: PageProps<"/c/[slug]">) {
  return (
    <main className="flex flex-1 flex-col">
      <header className="frame flex items-center justify-between pt-4">
        <Wordmark />
        <span className="text-kraft-ink font-mono text-xs tracking-[0.12em]">
          PUBLIC MANIFEST
        </span>
      </header>
      <Suspense fallback={<p className="frame text-kraft-ink py-16">Loading the manifest…</p>}>
        {params.then(({ slug }) => (
          <Manifest slug={slug} />
        ))}
      </Suspense>
    </main>
  );
}

async function Manifest({ slug }: { slug: string }) {
  await connection();
  const data = await publicChangelog(slug);
  if (!data) notFound();
  const { project, notes } = data;

  return (
    <div className="frame pt-10 pb-20">
      <h1 className="font-stencil text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.9] font-extrabold tracking-[0.02em] uppercase">
        {project.name}
      </h1>
      <p className="text-kraft-ink mt-3 font-mono text-sm">
        {notes.length} {notes.length === 1 ? "RELEASE" : "RELEASES"} SHIPPED
      </p>

      {notes.length === 0 ? (
        <p className="border-thermal bg-stock mt-10 max-w-[48ch] border-4 p-6 text-lg">
          Nothing has shipped here yet. Releases appear on this page once
          they’re published.
        </p>
      ) : (
        <ol className="mt-12 flex flex-col gap-16">
          {notes.map((note) => (
            <li
              key={note.id}
              id={versionAnchor(note.version)}
              className="grid scroll-mt-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"
            >
              <ShippingLabel note={note} projectName={project.name} slug={project.slug} />
              <div className="bg-stock border-thermal border-x-4 border-b-4 px-5 py-6 sm:px-8 xl:border-t-4 xl:border-l-0 xl:py-8">
                <Description text={note.description} />
              </div>
            </li>
          ))}
        </ol>
      )}

      <p className="text-kraft-ink mt-16 text-sm">
        Release notes published with{" "}
        <Link href="/" className="text-thermal font-semibold underline">
          Patchnote
        </Link>
        .
      </p>
    </div>
  );
}
