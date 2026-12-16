import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddSkill,
  fileDeleteSkill,
  usesFileStore,
} from "@/lib/file-store";
import { getPortfolio } from "@/lib/portfolio";

export async function POST(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as { label?: string; category?: string };
  const label = body.label?.trim();
  const category = body.category?.trim() || "General";
  if (!label) {
    return Response.json({ error: "Label required" }, { status: 400 });
  }

  if (usesFileStore()) {
    await fileAddSkill(label, category);
  } else {
    const [{ max = 0 } = {}] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from skills",
    );
    await sql(
      "insert into skills (label, category, sort_order) values ($1, $2, $3)",
      [label, category, Number(max ?? 0) + 1],
    );
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}

export async function DELETE(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!Number.isFinite(id)) {
    return Response.json({ error: "Invalid id" }, { status: 400 });
  }

  if (usesFileStore()) {
    await fileDeleteSkill(id);
  } else {
    await sql("delete from skills where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
