import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddEducation,
  fileDeleteEducation,
  usesFileStore,
} from "@/lib/file-store";
import { getPortfolio } from "@/lib/portfolio";

export async function POST(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as { school?: string; detail?: string };
  const school = body.school?.trim();
  if (!school) {
    return Response.json({ error: "School required" }, { status: 400 });
  }

  if (usesFileStore()) {
    await fileAddEducation(school, body.detail?.trim() ?? "");
  } else {
    const [{ max = 0 } = {}] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from education",
    );
    await sql(
      "insert into education (school, detail, sort_order) values ($1, $2, $3)",
      [school, body.detail?.trim() ?? "", Number(max ?? 0) + 1],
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
    await fileDeleteEducation(id);
  } else {
    await sql("delete from education where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
