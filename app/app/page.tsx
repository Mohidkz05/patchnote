import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProjectForm } from "@/components/forms";
import { listProjects } from "@/lib/data";
import { currentUserId } from "@/lib/session";
import { createProject } from "./actions";

export const metadata: Metadata = { title: "Your workspace", robots: { index: false } };

export default function WorkspacePage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-12 px-5 py-10 sm:px-8 lg:grid-cols-[1fr_22rem] lg:py-14">
      <section aria-labelledby="projects-heading" className="flex flex-col gap-6">
        <h1 id="projects-heading" className="font-stencil text-[clamp(2.5rem,6vw,4rem)] leading-[0.9] font-extrabold">
          YOUR PROJECTS
        </h1>
        <Suspense fallback={<p className="text-muted">Loading your projects…</p>}>
          <ProjectList />
        </Suspense>
      </section>

      <aside className="flex flex-col gap-6">
        <section aria-labelledby="new-heading" className="border-thermal border-4 p-5">
          <h2 id="new-heading" className="font-stencil mb-4 text-2xl font-extrabold">
            NEW PROJECT
          </h2>
          <ProjectForm action={createProject} />
        </section>
        <p className="text-muted text-sm leading-relaxed">
          No sign-up: this workspace belongs to this browser, through a
          private cookie. Clearing your cookies or switching browsers starts a
          fresh one. Published changelogs stay public either way.
        </p>
      </aside>
    </main>
  );
}

async function ProjectList() {
  const userId = await currentUserId();
  const projects = userId ? await listProjects(userId) : [];

  if (projects.length === 0) {
    return (
      <div className="border-thermal border-4 border-dashed p-6">
        <p className="text-lg font-semibold">Nothing on the manifest yet.</p>
        <p className="text-muted mt-1">
          Name your first project to get a changelog page and share images
          for every release.
        </p>
      </div>
    );
  }

  return (
    <ul className="border-thermal border-t-4">
      {projects.map((p) => (
        <li key={p.id} className="border-thermal border-b-4">
          <Link
            href={`/app/${p.id}`}
            className="hover:bg-thermal hover:text-stock group flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-2 py-4 transition-colors duration-100"
          >
            <span className="text-xl font-semibold">{p.name}</span>
            <span className="font-mono text-xs tracking-[0.08em]">
              {p.shipped} SHIPPED · {p.total - p.shipped} DRAFT
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
