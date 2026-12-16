import { canEditPortfolio } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { requireEditor } from "@/lib/auth";
import { sql } from "@/lib/db";
import { getPortfolio } from "@/lib/portfolio";

export async function GET(request: Request) {
  const canEdit = await canEditPortfolio(request);
  const portfolio = await getPortfolio(canEdit);
  return Response.json(portfolio, {
    headers: { "cache-control": "private, no-store" },
  });
}

export async function PUT(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as {
    profile?: {
      full_name?: string;
      headline?: string;
      location?: string;
      phone?: string;
      email?: string;
      summary?: string;
      hero_image_id?: number | null;
    };
  };

  if (!body.profile) {
    return Response.json({ error: "Missing profile" }, { status: 400 });
  }

  const p = body.profile;
  await sql(
    `update profile set
      full_name = coalesce($1, full_name),
      headline = coalesce($2, headline),
      location = coalesce($3, location),
      phone = coalesce($4, phone),
      email = coalesce($5, email),
      summary = coalesce($6, summary),
      hero_image_id = case when $7::boolean then $8 else hero_image_id end,
      updated_at = now()
     where id = 1`,
    [
      p.full_name ?? null,
      p.headline ?? null,
      p.location ?? null,
      p.phone ?? null,
      p.email ?? null,
      p.summary ?? null,
      Object.prototype.hasOwnProperty.call(p, "hero_image_id"),
      p.hero_image_id ?? null,
    ],
  );

  const portfolio = await getPortfolio(true);
  return Response.json(portfolio, {
    headers: { "cache-control": "private, no-store" },
  });
}
