import { renderShowcase } from "../lib/showcase.js";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(renderShowcase(), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
