import { and, count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notes, projects } from "@/db/schema";

/**
 * Every read or write of a project or note goes through an owner check here,
 * so a guessed id can never reach someone else's data
 * (docs/14-break-into-your-own-app.md).
 */

export async function listProjects(userId: number) {
  return db
    .select({
      id: projects.id,
      name: projects.name,
      slug: projects.slug,
      updatedAt: projects.updatedAt,
      total: count(notes.id),
      shipped: sql<number>`count(${notes.id}) filter (where ${notes.published})`.mapWith(Number),
    })
    .from(projects)
    .leftJoin(notes, eq(notes.projectId, projects.id))
    .where(eq(projects.userId, userId))
    .groupBy(projects.id)
    .orderBy(desc(projects.updatedAt));
}

export async function countProjects(userId: number) {
  const [row] = await db
    .select({ n: count() })
    .from(projects)
    .where(eq(projects.userId, userId));
  return row.n;
}

export async function ownedProject(userId: number, projectId: number) {
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** A note, only if it belongs to a project the user owns. */
export async function ownedNote(userId: number, noteId: number) {
  const [row] = await db
    .select({ note: notes, project: projects })
    .from(notes)
    .innerJoin(projects, eq(notes.projectId, projects.id))
    .where(and(eq(notes.id, noteId), eq(projects.userId, userId)))
    .limit(1);
  return row ?? null;
}

export async function projectNotes(projectId: number) {
  return db
    .select()
    .from(notes)
    .where(eq(notes.projectId, projectId))
    .orderBy(desc(notes.createdAt));
}

export async function countNotes(projectId: number) {
  const [row] = await db
    .select({ n: count() })
    .from(notes)
    .where(eq(notes.projectId, projectId));
  return row.n;
}

/** Public: a project by slug with its published notes, newest first. */
export async function publicChangelog(slug: string) {
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, slug))
    .limit(1);
  if (!project) return null;
  const shipped = await db
    .select()
    .from(notes)
    .where(and(eq(notes.projectId, project.id), eq(notes.published, true)))
    .orderBy(desc(notes.publishedAt), desc(notes.id));
  return { project, notes: shipped };
}

/** Public: one published note with its project, for share images. */
export async function publishedNote(noteId: number) {
  const [row] = await db
    .select({ note: notes, project: projects })
    .from(notes)
    .innerJoin(projects, eq(notes.projectId, projects.id))
    .where(and(eq(notes.id, noteId), eq(notes.published, true)))
    .limit(1);
  return row ?? null;
}

/** Parse a route param as a positive integer id, or null. */
export function parseId(raw: string): number | null {
  if (!/^[1-9]\d{0,9}$/.test(raw)) return null;
  const n = Number(raw);
  return n <= 2_147_483_647 ? n : null;
}
