"use client";

import { useEffect, useState } from "react";

type KeyStatus = {
  openai: boolean;
  gemini: boolean;
  updatedAt: { openai: string | null; gemini: string | null };
};

type DeployState = "requested" | "provisioning" | "bootstrapping" | "validating" | "ready" | "failed";

type DeploySnapshot = {
  state: DeployState;
  updatedAt: string;
  logs: string[];
  healthCheckUrl: string;
};

const states: DeployState[] = ["requested", "provisioning", "bootstrapping", "validating", "ready", "failed"];

export default function Dashboard() {
  const [keys, setKeys] = useState<KeyStatus | null>(null);
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [deploy, setDeploy] = useState<DeploySnapshot | null>(null);
  const [note, setNote] = useState<string>("");

  const load = async () => {
    const [k, d] = await Promise.all([
      fetch("/api/keys").then((r) => r.json()),
      fetch("/api/deploy/state").then((r) => r.json()),
    ]);
    setKeys(k);
    setDeploy(d);
  };

  useEffect(() => {
    load();
  }, []);

  const saveKey = async (provider: "openai" | "gemini", key: string) => {
    const res = await fetch("/api/keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, key }),
    }).then((r) => r.json());
    setNote(`${provider.toUpperCase()} key saved (${res.decryptOk ? "encrypted OK" : "decrypt check failed"})`);
    await load();
  };

  const deployAction = async (kind: "advance" | "fail" | "reset") => {
    const url = kind === "reset" ? "/api/deploy/reset" : "/api/deploy/advance";
    const body = kind === "fail" ? { forceFail: true } : {};
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then((r) => r.json());
    setDeploy(res);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Romulus OpenClaw Dashboard (MVP)</h1>
        {note ? <p className="text-sm text-emerald-300">{note}</p> : null}

        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <h2 className="text-xl font-semibold">Provider Key Management</h2>
            <p className="text-sm text-slate-300">Keys are encrypted-at-rest (AES-256-GCM) via storage abstraction.</p>
            <div className="space-y-2">
              <label className="text-sm">OpenAI API Key</label>
              <input className="w-full rounded bg-slate-800 px-3 py-2" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)} placeholder="sk-..." />
              <button className="rounded bg-blue-600 px-3 py-2 text-sm" onClick={() => saveKey("openai", openaiKey)}>Save OpenAI key</button>
              <p className="text-xs text-slate-400">Saved: {keys?.openai ? "Yes" : "No"} {keys?.updatedAt.openai ? `(updated ${new Date(keys.updatedAt.openai).toLocaleString()})` : ""}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm">Gemini API Key</label>
              <input className="w-full rounded bg-slate-800 px-3 py-2" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="AIza..." />
              <button className="rounded bg-indigo-600 px-3 py-2 text-sm" onClick={() => saveKey("gemini", geminiKey)}>Save Gemini key</button>
              <p className="text-xs text-slate-400">Saved: {keys?.gemini ? "Yes" : "No"} {keys?.updatedAt.gemini ? `(updated ${new Date(keys.updatedAt.gemini).toLocaleString()})` : ""}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-3">
            <h2 className="text-xl font-semibold">Skill Selection / Install (Placeholder)</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {[
                "github",
                "weather",
                "healthcheck",
                "tmux",
                "oracle",
                "mcporter",
              ].map((skill) => (
                <label key={skill} className="flex items-center gap-2 rounded border border-slate-700 p-2">
                  <input type="checkbox" disabled /> {skill}
                </label>
              ))}
            </div>
            <button className="rounded bg-slate-700 px-3 py-2 text-sm" disabled>
              Install Selected (coming soon)
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
          <h2 className="text-xl font-semibold">Deploy Flow State Machine</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {states.map((state) => (
              <span
                key={state}
                className={`rounded-full px-3 py-1 border ${deploy?.state === state ? "bg-emerald-700 border-emerald-500" : "bg-slate-800 border-slate-700"}`}
              >
                {state}
              </span>
            ))}
          </div>
          <p className="text-sm text-slate-300">Health-check hook: {deploy?.healthCheckUrl ?? "-"}</p>
          <div className="flex gap-2">
            <button className="rounded bg-emerald-600 px-3 py-2 text-sm" onClick={() => deployAction("advance")}>Advance</button>
            <button className="rounded bg-rose-600 px-3 py-2 text-sm" onClick={() => deployAction("fail")}>Force Fail</button>
            <button className="rounded bg-slate-700 px-3 py-2 text-sm" onClick={() => deployAction("reset")}>Reset</button>
          </div>
          <div className="rounded bg-black/40 p-3 font-mono text-xs max-h-56 overflow-auto space-y-1">
            {(deploy?.logs ?? []).map((line, i) => (
              <p key={i}>[{i + 1}] {line}</p>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
