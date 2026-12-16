export function assertSameOriginMutation(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
