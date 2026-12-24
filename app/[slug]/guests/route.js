import { openGuestList, unlockGuestList } from "../../../lib/guest-access.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { slug } = await params;
  return openGuestList(request, slug);
}

export async function POST(request, { params }) {
  const { slug } = await params;
  return unlockGuestList(request, slug);
}
