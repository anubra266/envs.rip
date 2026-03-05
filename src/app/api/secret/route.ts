import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";
import { v4 as uuidv4 } from "uuid";

const VALID_EXPIRY = new Set([3600, 86400, 604800]);
const MAX_CIPHERTEXT_SIZE = 100 * 1024;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ciphertext, iv, expiresIn, salt, hasPassphrase } = body;

    if (!ciphertext || typeof ciphertext !== "string") {
      return NextResponse.json(
        { error: "ciphertext is required" },
        { status: 400 }
      );
    }

    if (!iv || typeof iv !== "string") {
      return NextResponse.json(
        { error: "iv is required" },
        { status: 400 }
      );
    }

    if (!VALID_EXPIRY.has(expiresIn)) {
      return NextResponse.json(
        { error: "expiresIn must be 3600, 86400, or 604800" },
        { status: 400 }
      );
    }

    if (ciphertext.length > MAX_CIPHERTEXT_SIZE) {
      return NextResponse.json(
        { error: "Payload too large (max 100KB)" },
        { status: 413 }
      );
    }

    if (hasPassphrase && (!salt || typeof salt !== "string")) {
      return NextResponse.json(
        { error: "salt is required for passphrase-protected secrets" },
        { status: 400 }
      );
    }

    const id = uuidv4();
    const value = JSON.stringify({
      ciphertext,
      iv,
      createdAt: Date.now(),
      ...(hasPassphrase && { salt, hasPassphrase: true }),
    });

    await redis.set(`s:${id}`, value, { ex: expiresIn });

    return NextResponse.json({ id });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
