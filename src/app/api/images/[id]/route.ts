import { sql } from "@/lib/db";
import { fileGetImage, usesFileStore } from "@/lib/file-store";

type ImageRow = {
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
    const image = await fileGetImage(id);
    if (!image) return new Response("Not found", { status: 404 });
    const bytes = Buffer.from(image.data, "base64");
    return new Response(bytes, {
      headers: {
        "content-type": image.mime_type,
        "content-disposition": `inline; filename="${image.filename.replace(/"/g, "")}"`,
        "cache-control": "private, max-age=3600",
      },
    });
  }

  const rows = await sql<ImageRow>(
    "select filename, mime_type, data from images where id = $1",
    [id],
  );
  const image = rows[0];
  if (!image) return new Response("Not found", { status: 404 });

  const bytes =
    typeof image.data === "string"
      ? Buffer.from(image.data, "base64")
      : Buffer.from(image.data);

  return new Response(bytes, {
    headers: {
      "content-type": image.mime_type,
      "content-disposition": `inline; filename="${image.filename.replace(/"/g, "")}"`,
      "cache-control": "private, max-age=3600",
    },
  });
}
