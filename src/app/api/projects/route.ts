import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddProject,
  fileDeleteProject,
  fileUpdateProject,
  usesFileStore,
} from "@/lib/file-store";
import { getPortfolio } from "@/lib/portfolio";

export async function POST(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as {
    title?: string;
    description?: string;
    url?: string;
    tags?: string[];
  };

  const title = body.title?.trim();
  const description = body.description?.trim();
  const url = body.url?.trim();
  if (!title || !description || !url) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const tags = (body.tags ?? []).map((t) => t.trim()).filter(Boolean);

  if (usesFileStore()) {
    await fileAddProject({ title, description, url, tags });
  } else {
    const [{ max = 0 } = {}] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from projects",
    );
    await sql(
      `insert into projects (title, description, url, tags, sort_order)
       values ($1, $2, $3, $4::jsonb, $5)`,
      [title, description, url, JSON.stringify(tags), Number(max ?? 0) + 1],
    );
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}

export async function PUT(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as {
    id?: number;
    title?: string;
    description?: string;
    url?: string;
    tags?: string[];
  };
  if (!body.id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }

  if (usesFileStore()) {
    await fileUpdateProject(body.id, {
      ...(body.title?.trim() ? { title: body.title.trim() } : {}),
      ...(body.description?.trim()
        ? { description: body.description.trim() }
        : {}),
      ...(body.url?.trim() ? { url: body.url.trim() } : {}),
      ...(body.tags ? { tags: body.tags } : {}),
    });
  } else {
    await sql(
      `update projects set
        title = coalesce($2, title),
        description = coalesce($3, description),
        url = coalesce($4, url),
        tags = coalesce($5::jsonb, tags)
       where id = $1`,
      [
        body.id,
        body.title?.trim() ?? null,
        body.description?.trim() ?? null,
        body.url?.trim() ?? null,
        body.tags ? JSON.stringify(body.tags) : null,
      ],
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
    await fileDeleteProject(id);
  } else {
    await sql("delete from projects where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
