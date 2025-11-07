"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";

export default function Header() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  return (
    <header className="border-b sticky top-0 bg-white/70 dark:bg-zinc-900/70 backdrop-blur z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="font-semibold text-lg">Karmic Canteen</Link>
        <nav className="flex items-center gap-4">
          {session && (
            <>
              <Link href="/dashboard" className={linkCls(pathname === "/dashboard")}>Dashboard</Link>
              {(session.user as any)?.role === "admin" && (
                <Link href="/admin" className={linkCls(pathname === "/admin")}>Admin</Link>
              )}
            </>
          )}
          {status === "authenticated" ? (
            <button onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-1.5 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">Logout</button>
          ) : (
            <button onClick={() => signIn(undefined, { callbackUrl: "/dashboard" })} className="px-3 py-1.5 rounded border">Login</button>
          )}
        </nav>
      </div>
    </header>
  );
}

function linkCls(active: boolean) {
  return `px-2 py-1 rounded ${active ? "bg-zinc-100 dark:bg-zinc-800" : "hover:bg-zinc-50 dark:hover:bg-zinc-800"}`;
}
