import { generateJudgeVerdict } from "@/lib/ai/judge";
import { parseJudgeRequest } from "@/lib/ai/judge-schemas";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const parsed = parseJudgeRequest(body);
  if (!parsed) {
    return Response.json({ error: "INVALID_REQUEST" }, { status: 400 });
  }

  const response = await generateJudgeVerdict(parsed);
  return Response.json(response, {
    headers: { "Cache-Control": "no-store" },
  });
}
