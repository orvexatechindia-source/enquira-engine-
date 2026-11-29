export const dynamic = "force-dynamic";

export function GET() {
  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY);
  return Response.json({
    ok: true,
    ai: hasKey ? "claude" : "approved facts only (no ANTHROPIC_API_KEY set)",
    model: hasKey ? process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5" : null,
  });
}
