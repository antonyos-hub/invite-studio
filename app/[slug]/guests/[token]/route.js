import { openGuestList } from "../../../../lib/guest-access.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { slug, token } = await params;
  return openGuestList(request, slug, token);
}
