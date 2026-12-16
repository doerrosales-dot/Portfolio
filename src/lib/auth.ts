import { getIdentity } from "../../cursor/identity";

export async function canEditPortfolio(request: Request): Promise<boolean> {
  const identity = await getIdentity(request);
  return identity.verified && identity.kind === "person";
}

export async function requireEditor(request: Request) {
  const identity = await getIdentity(request);
  if (!identity.verified || identity.kind !== "person") {
    return Response.json(
      { error: "Sign in required to edit this portfolio." },
      { status: 401, headers: { "cache-control": "private, no-store" } },
    );
  }
  return identity;
}
