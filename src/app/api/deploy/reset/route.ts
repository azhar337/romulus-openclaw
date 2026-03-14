import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { resetDeployState } from "@/lib/deploy-state";

export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json(await resetDeployState());
}
