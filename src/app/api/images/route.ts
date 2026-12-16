import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddImage,
  fileDeleteImage,
  fileSetHeroImage,
  usesFileStore,
} from "@/lib/file-store";
import { getPortfolio } from "@/lib/portfolio";

const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const form = await request.formData();
  const file = form.get("file");
  const title = String(form.get("title") ?? "").trim() || "Portfolio image";
  const setAsHero = String(form.get("setAsHero") ?? "") === "true";

  if (!(file instanceof File)) {
    return Response.json({ error: "File required" }, { status: 400 });
  }
  if (!ALLOWED.has(file.type)) {
    return Response.json(
      { error: "Only JPEG, PNG, WebP, or GIF images are allowed" },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "Image too large (max 4MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (usesFileStore()) {
    await fileAddImage({
      title,
      filename: file.name || "image",
      mime_type: file.type,
      size_bytes: buffer.byteLength,
      data: buffer,
      setAsHero,
    });
  } else {
    const rows = await sql<{ id: number }>(
      `insert into images (title, filename, mime_type, size_bytes, data)
       values ($1, $2, $3, $4, $5)
       returning id`,
      [
        title,
        file.name || "image",
        file.type,
        buffer.byteLength,
        buffer,
      ],
    );
    const imageId = rows[0]?.id;
    if (setAsHero && imageId) {
      await sql(
        "update profile set hero_image_id = $1, updated_at = now() where id = 1",
        [imageId],
      );
    }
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
    await fileDeleteImage(id);
  } else {
    await sql(
      "update profile set hero_image_id = null where hero_image_id = $1",
      [id],
    );
    await sql("delete from images where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}

export async function PATCH(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const body = (await request.json()) as {
    id?: number;
    setAsHero?: boolean;
    title?: string;
  };
  if (!body.id) {
    return Response.json({ error: "Missing id" }, { status: 400 });
  }

  if (usesFileStore()) {
    if (body.setAsHero) await fileSetHeroImage(body.id);
  } else {
    if (body.title?.trim()) {
      await sql("update images set title = $2 where id = $1", [
        body.id,
        body.title.trim(),
      ]);
    }
    if (body.setAsHero) {
      await sql(
        "update profile set hero_image_id = $1, updated_at = now() where id = 1",
        [body.id],
      );
    }
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
