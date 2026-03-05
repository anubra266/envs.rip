import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "burned" }, { status: 404 });
    }

    const key = `s:${id}`;
    const raw = await redis.getdel<string>(key);

    if (!raw) {
      return NextResponse.json({ error: "burned" }, { status: 404 });
    }

    const data = typeof raw === "string" ? JSON.parse(raw) : raw;

    return NextResponse.json({
      ciphertext: data.ciphertext,
      iv: data.iv,
      ...(data.hasPassphrase && { salt: data.salt, hasPassphrase: true }),
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
