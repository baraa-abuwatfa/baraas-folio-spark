import { describe, expect, it } from "vitest";
import backup from "../../content-backup/portfolio-content-2026-11-18.json";

const url = process.env["SUPABASE_URL"] ?? process.env["VITE_SUPABASE_URL"];
const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? process.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
const headers = { apikey: key ?? "", Authorization:`Bearer ${key??""}`, "Content-Type": "application/json" };

async function rows(kind: string) {
  const res = await fetch(
    `${url}/rest/v1/content_items?select=data&published=eq.true&kind=eq.${kind}&order=sort_order`,
    { headers },
  );
  return ((await res.json()) as { data: unknown }[]).map((r) => r.data);
}

describe.skipIf(!url || !key)("database content matches the pre-migration backup", () => {
  it.each([
    ["project", backup.projects],
    ["service", backup.services],
    ["skill_group", backup.skillGroups],
    ["category", backup.categories],
    ["experience", backup.experience],
  ] as const)("%s rows are identical", async (kind, expected) => {
    expect(await rows(kind)).toEqual(expected);
  });
  it("identity is identical", async () => {
    expect((await rows("identity"))[0]).toMatchObject(backup.identity);
  });
  it("visitors cannot add content", async () => {
    const res = await fetch(`${url}/rest/v1/content_items`, {
      method: "POST",
      headers,
      body: JSON.stringify({ kind: "service", slug: "x", data: {} }),
    });
    expect(res.ok).toBe(false);
  });
  it("visitors cannot read the roles list", async () => {
    const res = await fetch(`${url}/rest/v1/user_roles?select=*`, { headers });
    const body = res.ok ? ((await res.json()) as unknown[]) : [];
    expect(body).toEqual([]);
  });
});
