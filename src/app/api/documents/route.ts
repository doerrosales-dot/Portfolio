import { requireEditor } from "@/lib/auth";
import { assertSameOriginMutation } from "@/lib/csrf";
import { sql } from "@/lib/db";
import {
  fileAddDocument,
  fileDeleteDocument,
  usesFileStore,
} from "@/lib/file-store";
import { getPortfolio } from "@/lib/portfolio";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const forbidden = assertSameOriginMutation(request);
  if (forbidden) return forbidden;
  const editor = await requireEditor(request);
  if (editor instanceof Response) return editor;

  const form = await request.formData();
  const file = form.get("file");
  const title = String(form.get("title") ?? "").trim();

  if (!(file instanceof File)) {
    return Response.json({ error: "File required" }, { status: 400 });
  }
  if (!title) {
    return Response.json({ error: "Title required" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "File too large (max 5MB)" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (usesFileStore()) {
    await fileAddDocument({
      title,
      filename: file.name || "document",
      mime_type: file.type || "application/octet-stream",
      size_bytes: buffer.byteLength,
      data: buffer,
    });
  } else {
    await sql(
      `insert into documents (title, filename, mime_type, size_bytes, data)
       values ($1, $2, $3, $4, $5)`,
      [
        title,
        file.name || "document",
        file.type || "application/octet-stream",
        buffer.byteLength,
        buffer,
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
    await fileDeleteDocument(id);
  } else {
    await sql("delete from documents where id = $1", [id]);
  }

  return Response.json(await getPortfolio(true), {
    headers: { "cache-control": "private, no-store" },
  });
}
