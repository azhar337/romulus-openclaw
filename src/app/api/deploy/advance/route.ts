import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { advanceDeployState } from "@/lib/deploy-state";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const forceFail = Boolean(body?.forceFail);
  const state = await advanceDeployState(forceFail);
  return NextResponse.json(state);
}
