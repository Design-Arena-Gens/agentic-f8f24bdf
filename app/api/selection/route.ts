import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const date = url.searchParams.get("date");
  if (!date) return NextResponse.json({ error: "date is required" }, { status: 400 });
  const key = `karmic_selection_${date}`;
  const cookieStore = cookies();
  const value = cookieStore.get(key)?.value;
  if (!value) return NextResponse.json({ selection: { breakfast: false, lunch: false, snacks: false } });
  try {
    const parsed = JSON.parse(value);
    return NextResponse.json({ selection: parsed });
  } catch {
    return NextResponse.json({ selection: { breakfast: false, lunch: false, snacks: false } });
  }
}

export async function POST(req: Request) {
  const { date, selection } = await req.json();
  if (!date || !selection) return NextResponse.json({ error: "date and selection required" }, { status: 400 });
  const key = `karmic_selection_${date}`;
  const res = NextResponse.json({ ok: true });
  res.headers.append("Set-Cookie", `${key}=${encodeURIComponent(JSON.stringify(selection))}; Path=/; HttpOnly; Max-Age=${60 * 60 * 24 * 60}; SameSite=Lax`);
  return res;
}
