import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddExperience,
  fileDeleteExperience,
  fileUpdateExperience,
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
    organization?: string;
    period?: string;
    category?: string;
    bullets?: string[];
  };

  const title = body.title?.trim();
  const organization = body.organization?.trim();
  const period = body.period?.trim();
  const category = body.category?.trim() || "General";
  if (!title || !organization || !period) {
    return Response.json({ error: "Missing fields" }, { status: 400 });
  }

  const bullets = (body.bullets ?? []).map((b) => b.trim()).filter(Boolean);

  if (usesFileStore()) {
    await fileAddExperience({
      title,
      organization,
      period,
      category,
      bullets,
    });
  } else {
    const [{ max = 0 } = {}] = await sql<{ max: number | null }>(
      "select max(sort_order) as max from experiences",
    );
    await sql(
      `insert into experiences (title, organization, period, category, bullets, sort_order)
       values ($1, $2, $3, $4, $5::jsonb, $6)`,
      [
        title,
        organization,
        period,
        category,
        JSON.stringify(bullets),
        Number(max ?? 0) + 1,
      ],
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
    organization?: string;
    period?: string;
    category?: string;
    bullets?: string[];
  };
  if (!body.id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }

  if (usesFileStore()) {
    await fileUpdateExperience(body.id, {
      ...(body.title?.trim() ? { title: body.title.trim() } : {}),
      ...(body.organization?.trim()
        ? { organization: body.organization.trim() }
        : {}),
      ...(body.period?.trim() ? { period: body.period.trim() } : {}),
      ...(body.category?.trim() ? { category: body.category.trim() } : {}),
      ...(body.bullets ? { bullets: body.bullets } : {}),
    });
  } else {
    await sql(
      `update experiences set
        title = coalesce($2, title),
        organization = coalesce($3, organization),
        period = coalesce($4, period),
        category = coalesce($5, category),
        bullets = coalesce($6::jsonb, bullets)
       where id = $1`,
      [
        body.id,
        body.title?.trim() ?? null,
        body.organization?.trim() ?? null,
        body.period?.trim() ?? null,
        body.category?.trim() ?? null,
        body.bullets ? JSON.stringify(body.bullets) : null,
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
    await fileDeleteExperience(id);
  } else {
    await sql("delete from experiences where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
