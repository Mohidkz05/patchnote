import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  // Null for anonymous workspaces: a visitor is identified only by their
  // session cookie until a real login exists (docs/13-add-login.md).
  email: text("email").unique(),
  name: text("name"),
  // SHA-256 of the session token held in the visitor's httpOnly cookie. The
  // raw token is never stored, so a database leak can't be replayed as a login.
  sessionHash: text("session_hash").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    name: text("name").notNull(),
    // Public changelog lives at /c/<slug>. Random, so projects can't be
    // enumerated by guessing names.
    slug: text("slug").notNull().unique(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("projects_user_id_idx").on(t.userId)],
);

export const notes = pgTable(
  "notes",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id),
    version: text("version").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    published: boolean("published").default(false).notNull(),
    // Set on first publish; this is the "shipped" date on the label.
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => [index("notes_project_id_idx").on(t.projectId)],
);

export type Project = typeof projects.$inferSelect;
export type Note = typeof notes.$inferSelect;
