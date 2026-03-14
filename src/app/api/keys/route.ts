import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { listProviderKeyStatus, testDecrypt, upsertProviderKey } from "@/lib/secrets";

const schema = z.object({
  provider: z.enum(["openai", "gemini"]),
  key: z.string().min(10),
});

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = await listProviderKeyStatus(userId);
  return NextResponse.json(status);
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  await upsertProviderKey(userId, parsed.data.provider, parsed.data.key);
  const decryptOk = await testDecrypt(userId, parsed.data.provider);

  return NextResponse.json({ ok: true, decryptOk });
}
