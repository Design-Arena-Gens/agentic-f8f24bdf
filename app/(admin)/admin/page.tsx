import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any)?.role !== "admin") redirect("/login?callbackUrl=/admin");

  const cookieStore = cookies();
  const today = new Date();
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  const key = `karmic_selection_${d.toISOString().slice(0, 10)}`;
  const selectionCookie = cookieStore.get(key);
  let counts = { breakfast: 0, lunch: 0, snacks: 0 };
  if (selectionCookie) {
    try {
      const sel = JSON.parse(selectionCookie.value);
      counts = {
        breakfast: sel.breakfast ? 1 : 0,
        lunch: sel.lunch ? 1 : 0,
        snacks: sel.snacks ? 1 : 0,
      };
    } catch {}
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <div className="rounded border p-4">
        <h2 className="font-medium mb-2">Headcounts (Demo)</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-4">In demo mode, counts reflect only your saved selections on this device. Connect a database to aggregate organization-wide.</p>
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded bg-zinc-100 dark:bg-zinc-800 p-4 text-center">
            <div className="text-3xl font-semibold">{counts.breakfast}</div>
            <div className="text-xs uppercase tracking-wide text-zinc-500">Breakfast</div>
          </div>
          <div className="rounded bg-zinc-100 dark:bg-zinc-800 p-4 text-center">
            <div className="text-3xl font-semibold">{counts.lunch}</div>
            <div className="text-xs uppercase tracking-wide text-zinc-500">Lunch</div>
          </div>
          <div className="rounded bg-zinc-100 dark:bg-zinc-800 p-4 text-center">
            <div className="text-3xl font-semibold">{counts.snacks}</div>
            <div className="text-xs uppercase tracking-wide text-zinc-500">Snacks</div>
          </div>
        </div>
      </div>
    </div>
  );
}
