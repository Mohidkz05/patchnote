"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { notes, projects } from "@/db/schema";
import { randomId } from "@/lib/ids";
import {
  countNotes,
  countProjects,
  ownedNote,
  ownedProject,
} from "@/lib/data";
import {
  LIMITS,
  parseNote,
  parseProjectName,
  type FieldErrors,
  type NoteInput,
} from "@/lib/release";
import { currentUserId, ensureUserId } from "@/lib/session";

export type FormState<K extends string> = {
  errors?: FieldErrors<K> & { form?: string };
  saved?: number; // bumps on success so the form can reset
  // What the visitor typed, echoed back on error: React resets a form after
  // every action, so without this a validation error would wipe their input.
  values?: Partial<Record<K, string>>;
};

function echo<K extends string>(form: FormData, keys: readonly K[]) {
  return Object.fromEntries(
    keys.map((k) => [k, String(form.get(k) ?? "").slice(0, 5000)]),
  ) as Partial<Record<K, string>>;
}
const NOTE_KEYS = ["version", "title", "description"] as const;

const SIGNED_OUT = "Your workspace cookie is missing. Reload the page to start a new one.";

export async function createProject(
  _prev: FormState<"name">,
  form: FormData,
): Promise<FormState<"name">> {
  const parsed = parseProjectName(form);
  if (!parsed.ok) return { errors: parsed.errors, values: echo(form, ["name"]) };

  const userId = await ensureUserId();
  if ((await countProjects(userId)) >= LIMITS.projectsPerUser)
    return {
      errors: {
        form: `A workspace holds up to ${LIMITS.projectsPerUser} projects.`,
      },
      values: echo(form, ["name"]),
    };

  const [created] = await db
    .insert(projects)
    .values({ userId, name: parsed.value, slug: randomId(10) })
    .returning({ id: projects.id });

  redirect(`/app/${created.id}`);
}

async function versionTaken(projectId: number, version: string, exceptId?: number) {
  const [clash] = await db
    .select({ id: notes.id })
    .from(notes)
    .where(
      and(
        eq(notes.projectId, projectId),
        eq(notes.version, version),
        exceptId ? ne(notes.id, exceptId) : undefined,
      ),
    )
    .limit(1);
  return Boolean(clash);
}

async function touch(projectId: number, slug: string) {
  await db
    .update(projects)
    .set({ updatedAt: new Date() })
    .where(eq(projects.id, projectId));
  revalidatePath(`/app/${projectId}`);
  revalidatePath(`/c/${slug}`);
  revalidatePath("/app");
}

export async function createNote(
  projectId: number,
  prev: FormState<keyof NoteInput>,
  form: FormData,
): Promise<FormState<keyof NoteInput>> {
  const userId = await currentUserId();
  if (!userId) return { errors: { form: SIGNED_OUT } };
  const project = await ownedProject(userId, projectId);
  if (!project) return { errors: { form: "That project isn’t in your workspace." } };

  const values = echo(form, NOTE_KEYS);
  const parsed = parseNote(form);
  if (!parsed.ok) return { errors: parsed.errors, values };
  if (await versionTaken(projectId, parsed.value.version))
    return {
      errors: { version: `${parsed.value.version} is already in this project.` },
      values,
    };
  if ((await countNotes(projectId)) >= LIMITS.notesPerProject)
    return {
      errors: { form: `A project holds up to ${LIMITS.notesPerProject} releases.` },
      values,
    };

  await db.insert(notes).values({ projectId, ...parsed.value });
  await touch(projectId, project.slug);
  return { saved: (prev.saved ?? 0) + 1 };
}

export async function updateNote(
  noteId: number,
  prev: FormState<keyof NoteInput>,
  form: FormData,
): Promise<FormState<keyof NoteInput>> {
  const userId = await currentUserId();
  if (!userId) return { errors: { form: SIGNED_OUT } };
  const owned = await ownedNote(userId, noteId);
  if (!owned) return { errors: { form: "That release isn’t in your workspace." } };

  const values = echo(form, NOTE_KEYS);
  const parsed = parseNote(form);
  if (!parsed.ok) return { errors: parsed.errors, values };
  if (await versionTaken(owned.project.id, parsed.value.version, noteId))
    return {
      errors: { version: `${parsed.value.version} is already in this project.` },
      values,
    };

  await db
    .update(notes)
    .set({ ...parsed.value, updatedAt: new Date() })
    .where(eq(notes.id, noteId));
  await touch(owned.project.id, owned.project.slug);
  return { saved: (prev.saved ?? 0) + 1 };
}

export async function setPublished(noteId: number, publish: boolean) {
  const userId = await currentUserId();
  if (!userId) return;
  const owned = await ownedNote(userId, noteId);
  if (!owned) return;

  await db
    .update(notes)
    .set({
      published: publish,
      // The ship date is fixed at first publish; unpublishing keeps it.
      publishedAt: publish ? (owned.note.publishedAt ?? new Date()) : owned.note.publishedAt,
      updatedAt: new Date(),
    })
    .where(eq(notes.id, noteId));
  await touch(owned.project.id, owned.project.slug);
}

export async function deleteNote(noteId: number) {
  const userId = await currentUserId();
  if (!userId) return;
  const owned = await ownedNote(userId, noteId);
  if (!owned) return;

  await db.delete(notes).where(eq(notes.id, noteId));
  await touch(owned.project.id, owned.project.slug);
}

export async function deleteProject(projectId: number) {
  const userId = await currentUserId();
  if (!userId) return;
  const project = await ownedProject(userId, projectId);
  if (!project) return;

  await db.delete(notes).where(eq(notes.projectId, projectId));
  await db.delete(projects).where(eq(projects.id, projectId));
  revalidatePath("/app");
  revalidatePath(`/c/${project.slug}`);
  redirect("/app");
}
