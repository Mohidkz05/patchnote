import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { sessionToken, sha256Hex } from "./ids";

/**
 * Anonymous workspaces. A visitor's first write creates a user row and sets an
 * httpOnly cookie holding a random 256-bit token; the database stores only the
 * token's SHA-256. No email, no password: the cookie *is* the workspace, and
 * the UI says so. Replaced by real login in docs/13-add-login.md.
 */
const COOKIE = "pn_session";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** The current visitor's user id, or null. Safe in Server Components. */
export async function currentUserId(): Promise<number | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const hash = await sha256Hex(token);
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.sessionHash, hash))
    .limit(1);
  return row?.id ?? null;
}

/**
 * The current visitor's user id, creating a workspace if they have none.
 * Server Functions only: it may set a cookie.
 */
export async function ensureUserId(): Promise<number> {
  const existing = await currentUserId();
  if (existing) return existing;

  const token = sessionToken();
  const [created] = await db
    .insert(users)
    .values({ sessionHash: await sha256Hex(token) })
    .returning({ id: users.id });

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
  return created.id;
}
