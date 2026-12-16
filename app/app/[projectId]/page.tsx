import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CopyLink, NoteForm } from "@/components/forms";
import { ShippingLabel } from "@/components/label";
import { quietButtonClass } from "@/components/ui";
import type { Note, Project } from "@/db/schema";
import { ownedProject, parseId, projectNotes } from "@/lib/data";
import { shippedJustNow } from "@/lib/label";
import { versionAnchor } from "@/lib/release";
import { currentUserId } from "@/lib/session";
import {
  createNote,
  deleteNote,
  deleteProject,
  setPublished,
  updateNote,
} from "../actions";

export const metadata: Metadata = { title: "Project", robots: { index: false } };

export default function ProjectPage({ params }: PageProps<"/app/[projectId]">) {
  return (
    <Suspense fallback={<p className="text-muted mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">Loading project…</p>}>
      {params.then(({ projectId }) => (
        <Editor rawId={projectId} />
      ))}
    </Suspense>
  );
}

async function Editor({ rawId }: { rawId: string }) {
  await connection();
  const id = parseId(rawId);
  const userId = await currentUserId();
  // Someone else's project and a missing one look identical: 404 either way.
  const project = id && userId ? await ownedProject(userId, id) : null;
  if (!project) notFound();
  const notes = await projectNotes(project.id);

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:py-14">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="font-stencil text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.92] font-extrabold uppercase">
            {project.name}
          </h1>
          <p className="text-muted">
            Public changelog:{" "}
            <Link href={`/c/${project.slug}`} className="text-thermal font-mono text-sm font-medium underline">
              /c/{project.slug}
            </Link>
          </p>
        </div>

        <section aria-labelledby="compose-heading" className="border-thermal border-4 p-5">
          <h2 id="compose-heading" className="font-stencil mb-4 text-2xl font-extrabold">
            NEW RELEASE
          </h2>
          <NoteForm action={createNote.bind(null, project.id)} submitLabel="Save draft" />
        </section>

        <DeleteProject project={project} />
      </div>

      <section aria-labelledby="manifest-heading" className="flex flex-col gap-6">
        <h2 id="manifest-heading" className="font-mono text-xs tracking-[0.12em]">
          MANIFEST · {notes.length} {notes.length === 1 ? "RELEASE" : "RELEASES"}
        </h2>
        {notes.length === 0 ? (
          <p className="border-thermal border-4 border-dashed p-6 text-lg">
            Your releases will be listed here. Write the first one, save it as a
            draft, then ship it when it’s ready.
          </p>
        ) : (
          <ol className="flex flex-col gap-10">
            {notes.map((note) => (
              <Release
                key={note.id}
                note={note}
                project={project}
                justShipped={note.published && shippedJustNow(note.publishedAt)}
              />
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}

function Release({ note, project, justShipped }: { note: Note; project: Project; justShipped: boolean }) {
  const card = `/api/card/${note.id}?v=${note.updatedAt.getTime()}`;
  return (
    <li className="flex flex-col">
      <ShippingLabel note={note} projectName={project.name} slug={project.slug} pressed={justShipped} headingLevel="h3" />
      <div className="border-thermal flex flex-wrap items-center gap-2 border-x-4 border-b-4 p-3">
        <form action={setPublished.bind(null, note.id, !note.published)}>
          <button type="submit" className={note.published ? quietButtonClass : "bg-signal text-stock border-signal hover:bg-thermal hover:border-thermal inline-flex min-h-11 items-center border-[3px] px-4 text-sm font-bold transition-colors duration-100"}>
            {note.published ? "Unpublish" : "Ship it"}
          </button>
        </form>
        {note.published && (
          <>
            <a href={card} target="_blank" rel="noreferrer" className={quietButtonClass}>
              Open image
            </a>
            <CopyLink path={card} label="Copy image link" />
            <Link href={`/c/${project.slug}#${versionAnchor(note.version)}`} className={quietButtonClass}>
              On changelog
            </Link>
          </>
        )}
      </div>

      <details className="border-thermal group border-x-4 border-b-4">
        <summary className="hover:bg-stock-dim flex min-h-11 cursor-pointer items-center px-4 font-mono text-xs tracking-[0.12em]">
          EDIT OR DELETE
        </summary>
        <div className="flex flex-col gap-6 p-4 pt-2">
          <NoteForm
            action={updateNote.bind(null, note.id)}
            initial={{ version: note.version, title: note.title, description: note.description }}
            submitLabel="Save changes"
          />
          <form action={deleteNote.bind(null, note.id)} className="border-thermal flex flex-wrap items-center gap-3 border-t-[3px] pt-4">
            <span className="text-muted text-sm">Deleting removes it from the changelog too.</span>
            <button type="submit" className="text-signal min-h-11 font-semibold underline">
              Delete {note.version}
            </button>
          </form>
        </div>
      </details>
    </li>
  );
}

function DeleteProject({ project }: { project: Project }) {
  return (
    <details className="text-sm">
      <summary className="text-muted inline-flex min-h-11 cursor-pointer items-center underline">
        Delete this project
      </summary>
      <form action={deleteProject.bind(null, project.id)} className="mt-2 flex flex-col items-start gap-2">
        <p className="text-muted">
          This deletes every release and takes down /c/{project.slug}. It can’t be undone.
        </p>
        <button type="submit" className="bg-signal text-stock inline-flex min-h-11 items-center px-4 font-bold">
          Delete {project.name}
        </button>
      </form>
    </details>
  );
}
