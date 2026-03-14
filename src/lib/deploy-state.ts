import fs from "fs/promises";
import path from "path";

export type DeployState = "requested" | "provisioning" | "bootstrapping" | "validating" | "ready" | "failed";

export type DeploySnapshot = {
  state: DeployState;
  updatedAt: string;
  logs: string[];
  healthCheckUrl: string;
};

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "deploy-state.json");

const ORDER: DeployState[] = ["requested", "provisioning", "bootstrapping", "validating", "ready"];

const defaultState: DeploySnapshot = {
  state: "requested",
  updatedAt: new Date().toISOString(),
  logs: ["Deploy requested."],
  healthCheckUrl: "https://example-health-check.local/status",
};

export async function getDeployState(): Promise<DeploySnapshot> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw) as DeploySnapshot;
  } catch {
    return defaultState;
  }
}

export async function setDeployState(next: DeploySnapshot) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(next, null, 2), "utf8");
}

export async function resetDeployState() {
  await setDeployState(defaultState);
  return defaultState;
}

export async function advanceDeployState(forceFail = false) {
  const current = await getDeployState();

  if (current.state === "ready" || current.state === "failed") return current;

  if (forceFail) {
    const failed: DeploySnapshot = {
      ...current,
      state: "failed",
      updatedAt: new Date().toISOString(),
      logs: [...current.logs, "Health-check hook failed. Marking deployment as failed."],
    };
    await setDeployState(failed);
    return failed;
  }

  const idx = ORDER.indexOf(current.state);
  const nextState = ORDER[Math.min(idx + 1, ORDER.length - 1)];
  const next: DeploySnapshot = {
    ...current,
    state: nextState,
    updatedAt: new Date().toISOString(),
    logs: [...current.logs, `Transitioned to ${nextState}.`],
  };
  await setDeployState(next);
  return next;
}
