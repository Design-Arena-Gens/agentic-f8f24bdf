import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/dashboard");
  return (
    <div className="container mx-auto max-w-2xl text-center space-y-6">
      <h1 className="text-3xl font-semibold">Welcome to Karmic Canteen</h1>
      <p className="text-zinc-600 dark:text-zinc-300">Confirm meals ahead of time to reduce food waste and ensure the kitchen prepares the right quantity.</p>
      <div className="flex items-center justify-center gap-3">
        <a href="/login" className="px-4 py-2 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">Login</a>
      </div>
      <p className="text-xs text-zinc-500">Demo login: admin@karmic.solutions / password123 ? or employee@karmic.solutions / password123</p>
    </div>
  );
}
