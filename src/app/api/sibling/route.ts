import { generateSiblingResponse } from "@/lib/ai/sibling";
import { parseSiblingRequest } from "@/lib/ai/schemas";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = parseSiblingRequest(body);
  if (!parsed) {
    return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const response = await generateSiblingResponse(parsed);
  return Response.json(response, {
    headers: { "Cache-Control": "no-store" },
  });
}
