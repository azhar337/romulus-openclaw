import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-6">
      <div className="max-w-xl text-center space-y-4">
        <h1 className="text-4xl font-bold">Romulus OpenClaw MVP</h1>
        <p className="text-slate-300">Secure provider key storage + deploy state machine mock + logs panel.</p>
        <p className="text-sm text-slate-400">Please sign in to access the dashboard.</p>
      </div>
    </main>
  );
}
