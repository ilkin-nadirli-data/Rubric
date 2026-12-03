import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const COOKIE_NAME = "rubric_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

export interface SessionUserPayload {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  isDemo?: boolean;
}

function getSecret(): string {
  return (
    process.env.RUBRIC_AUTH_SECRET?.trim() ||
    "rubric-default-hmac-session-secret-v2"
  );
}

function signToken(payload: SessionUserPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = createHmac("sha256", getSecret())
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token: string): SessionUserPayload | null {
  try {
    const [encodedPayload, signature] = token.split(".");
    if (!encodedPayload || !signature) return null;

    const expectedSig = createHmac("sha256", getSecret())
      .update(encodedPayload)
      .digest("base64url");

    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as SessionUserPayload;

    if (!decoded?.id || !decoded?.email || !decoded?.name) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) {
    return NextResponse.json({ user: null });
  }
  const user = verifyToken(raw);
  return NextResponse.json({ user });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<SessionUserPayload>;
    if (!body?.id || !body?.email || !body?.name) {
      return NextResponse.json(
        { error: "Invalid user session payload." },
        { status: 400 }
      );
    }

    const user: SessionUserPayload = {
      id: String(body.id),
      name: String(body.name).trim().slice(0, 60),
      email: String(body.email).trim().toLowerCase().slice(0, 120),
      createdAt: body.createdAt || new Date().toISOString(),
      isDemo: Boolean(body.isDemo),
    };

    const token = signToken(user);
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE_SECONDS,
    });

    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Failed to create session." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
