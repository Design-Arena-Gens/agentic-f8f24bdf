"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { format, addDays, setHours, setMinutes, isAfter } from "date-fns";

 type MealKey = "breakfast" | "lunch" | "snacks";
 type Selection = Record<MealKey, boolean>;

function nextDayISO() {
  const d = addDays(new Date(), 1);
  return format(d, "yyyy-MM-dd");
}

function cutoffDate() {
  // Cutoff 8:00 PM local time today for tomorrow's meals
  const now = new Date();
  const cutoff = setMinutes(setHours(now, 20), 0);
  return cutoff;
}

export default function DashboardPage() {
  const { status } = useSession();
  useEffect(() => {
    if (status === "unauthenticated") {
      window.location.href = "/login?callbackUrl=/dashboard";
    }
  }, [status]);
  
  if (status === "loading") return <p>Loading...</p>;
  if (status === "unauthenticated") return null;
  const [menu, setMenu] = useState<any | null>(null);
  const [selection, setSelection] = useState<Selection>({ breakfast: false, lunch: false, snacks: false });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const date = useMemo(() => nextDayISO(), []);
  const isClosed = isAfter(new Date(), cutoffDate());

  useEffect(() => {
    async function load() {
      const [menuRes, selRes] = await Promise.all([
        fetch(`/api/menu?date=${date}`, { cache: "no-store" }),
        fetch(`/api/selection?date=${date}`, { cache: "no-store" }),
      ]);
      const m = await menuRes.json();
      setMenu(m);
      if (selRes.ok) {
        const s = await selRes.json();
        if (s?.selection) setSelection(s.selection);
      }
      setLoaded(true);
    }
    load();
  }, [date]);

  async function save() {
    setSaving(true);
    const res = await fetch(`/api/selection`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, selection }),
    });
    setSaving(false);
    if (!res.ok) alert("Failed to save selection");
  }

  function toggle(key: MealKey) {
    if (isClosed) return;
    setSelection((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (!loaded) return <p>Loading...</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tomorrow's Menu ({date})</h1>
        <span className={`text-xs px-2 py-1 rounded ${isClosed ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"}`}>
          {isClosed ? "Cutoff passed (changes locked)" : `Cutoff: ${format(cutoffDate(), "p")} today`}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {(["breakfast", "lunch", "snacks"] as MealKey[]).map((key) => (
          <div key={key} className="rounded border p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="capitalize font-medium">{key}</h2>
              <button onClick={() => toggle(key)} disabled={isClosed} className={`text-sm px-2 py-1 rounded ${selection[key] ? "bg-emerald-600 text-white" : "bg-zinc-200 dark:bg-zinc-700"}`}>
                {selection[key] ? "Opted in" : "Opt out"}
              </button>
            </div>
            <ul className="text-sm text-zinc-600 dark:text-zinc-300 list-disc pl-5">
              {menu?.meals?.[key]?.items?.map((it: string) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={save} disabled={isClosed || saving} className="px-4 py-2 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
          {saving ? "Saving..." : "Save Selections"}
        </button>
        <a href="/admin" className="px-4 py-2 rounded border">View Admin (demo)</a>
      </div>

      <p className="text-xs text-zinc-500">Demo mode: selections are stored privately in a cookie on this device.</p>
    </div>
  );
}
