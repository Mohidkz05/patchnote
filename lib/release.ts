/**
 * Validation for user input. Everything a visitor types passes through here
 * before it touches the database (docs/15-handle-input-you-cannot-trust.md).
 * Pure functions: no database, no framework.
 */

export const LIMITS = {
  projectName: 60,
  version: 32,
  title: 120,
  description: 4000,
  projectsPerUser: 10,
  notesPerProject: 200,
} as const;

/** Semantic version, optional leading v, optional pre-release tag. */
const SEMVER =
  /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z-]+(\.[0-9A-Za-z-]+)*)?$/;

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export type Parsed<T, K extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors<K> };

/** Trim, collapse runs of whitespace inside single-line fields. */
function line(value: unknown): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Trim a multi-line field, normalise newlines, cap blank-line runs. */
function block(value: unknown): string {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** "1.2.0" or "v1.2.0" → "v1.2.0". Returns null when not a version. */
export function normaliseVersion(raw: string): string | null {
  const v = raw.trim();
  if (!SEMVER.test(v)) return null;
  return v.startsWith("v") ? v : `v${v}`;
}

export interface NoteInput {
  version: string;
  title: string;
  description: string;
}

export function parseNote(
  form: FormData,
): Parsed<NoteInput, keyof NoteInput> {
  const errors: FieldErrors<keyof NoteInput> = {};
  const rawVersion = line(form.get("version"));
  const title = line(form.get("title"));
  const description = block(form.get("description"));

  const version = normaliseVersion(rawVersion);
  if (!rawVersion) errors.version = "Add a version, like 1.4.0.";
  else if (rawVersion.length > LIMITS.version || !version)
    errors.version = "Use a version number like 1.4.0 or v2.0.0-beta.1.";

  if (!title) errors.title = "Give this release a title.";
  else if (title.length > LIMITS.title)
    errors.title = `Keep the title under ${LIMITS.title} characters.`;

  if (!description) errors.description = "Say what changed.";
  else if (description.length > LIMITS.description)
    errors.description = `Keep it under ${LIMITS.description} characters.`;

  if (Object.keys(errors).length > 0 || !version) return { ok: false, errors };
  return { ok: true, value: { version, title, description } };
}

export function parseProjectName(
  form: FormData,
): Parsed<string, "name"> {
  const name = line(form.get("name"));
  if (!name) return { ok: false, errors: { name: "Name your project." } };
  if (name.length > LIMITS.projectName)
    return {
      ok: false,
      errors: { name: `Keep it under ${LIMITS.projectName} characters.` },
    };
  return { ok: true, value: name };
}

/** Lines of a description; "- " or "* " lines become list items. */
export function descriptionBlocks(
  description: string,
): ({ kind: "p"; text: string } | { kind: "ul"; items: string[] })[] {
  const out: ({ kind: "p"; text: string } | { kind: "ul"; items: string[] })[] =
    [];
  for (const raw of description.split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    const bullet = /^[-*•]\s+(.*)$/.exec(l);
    const last = out[out.length - 1];
    if (bullet) {
      if (last?.kind === "ul") last.items.push(bullet[1]);
      else out.push({ kind: "ul", items: [bullet[1]] });
    } else out.push({ kind: "p", text: l });
  }
  return out;
}

/** "v1.2.0" → "v1-2-0", for #anchors on the public changelog. */
export function versionAnchor(version: string): string {
  return version.toLowerCase().replace(/[^a-z0-9-]/g, "-");
}
