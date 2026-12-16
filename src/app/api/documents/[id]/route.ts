import { sql } from "@/lib/db";
import { fileGetDocument, usesFileStore } from "@/lib/file-store";

type DocRow = {
  title: string;
  filename: string;
  mime_type: string;
  data: Buffer | Uint8Array | string;
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id: raw } = await context.params;
  const id = Number(raw);
  if (!Number.isFinite(id)) {
    return new Response("Not found", { status: 404 });
  }

  if (usesFileStore()) {
    const doc = await fileGetDocument(id);
    if (!doc) return new Response("Not found", { status: 404 });
    const bytes = Buffer.from(doc.data, "base64");
    return new Response(bytes, {
      headers: {
        "content-type": doc.mime_type,
        "content-disposition": `inline; filename="${doc.filename.replace(/"/g, "")}"`,
        "cache-control": "private, max-age=3600",
      },
    });
  }

  const rows = await sql<DocRow>(
    "select title, filename, mime_type, data from documents where id = $1",
    [id],
  );
  const doc = rows[0];
  if (!doc) return new Response("Not found", { status: 404 });

  const bytes =
    typeof doc.data === "string"
      ? Buffer.from(doc.data, "base64")
      : Buffer.from(doc.data);

  return new Response(bytes, {
    headers: {
      "content-type": doc.mime_type,
      "content-disposition": `inline; filename="${doc.filename.replace(/"/g, "")}"`,
      "cache-control": "private, max-age=3600",
    },
  });
}
