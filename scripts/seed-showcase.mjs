// Seeds Patchnote's own public changelog at /c/patchnote, from the repo's real
// history. Idempotent: does nothing if the showcase project already exists.
// Run: node --env-file=.env.local scripts/seed-showcase.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const RELEASES = [
  {
    version: "v0.1.0",
    title: "First deploy",
    shipped: "2026-11-04T18:00:00Z",
    description: "Patchnote exists.\n- Created with create-next-app\n- Live on Vercel",
  },
  {
    version: "v0.2.0",
    title: "Share images, cached at the edge",
    shipped: "2026-11-09T12:00:00Z",
    description:
      "- /api/card renders a 1200 × 630 image with Satori\n- Every input is length-capped\n- Edge-cached for a day: response time went from 1.2s to 0.16s",
  },
  {
    version: "v0.3.0",
    title: "A real database",
    shipped: "2026-11-09T20:00:00Z",
    description:
      "- Neon Postgres with the Drizzle ORM\n- A users → projects → notes schema, shipped as a versioned migration",
  },
  {
    version: "v1.0.0",
    title: "Workspaces, changelogs and shipping labels",
    shipped: "2026-12-17T12:00:00Z",
    description:
      "Patchnote is now usable end to end.\n- Private workspaces with no sign-up, held in an httpOnly session cookie\n- Draft, edit, publish and delete releases\n- A public changelog page for every project\n- Share images are built from saved, published releases only",
  },
];

const [exists] = await sql`select id from projects where slug = 'patchnote'`;
if (exists) {
  console.log("showcase already seeded (project", exists.id + ")");
  process.exit(0);
}

const [user] = await sql`insert into users (name) values ('Patchnote showcase') returning id`;
const [project] = await sql`insert into projects (user_id, name, slug) values (${user.id}, 'Patchnote', 'patchnote') returning id`;
for (const r of RELEASES) {
  await sql`insert into notes (project_id, version, title, description, published, published_at, created_at, updated_at)
            values (${project.id}, ${r.version}, ${r.title}, ${r.description}, true, ${r.shipped}, ${r.shipped}, ${r.shipped})`;
}
console.log("seeded showcase project", project.id, "with", RELEASES.length, "releases");
