import { NextResponse } from "next/server";
import {
  clearSessionUserCookie,
  getSessionUserFromCookies,
  SessionUserPayload,
  setSessionUserCookie,
} from "@/lib/sessionCookie";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function GET() {
  const user = await getSessionUserFromCookies();
  return NextResponse.json({
    user,
    supabaseConfigured: isSupabaseServerConfigured(),
  });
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
      storageMode: body.storageMode || "local",
    };

    await setSessionUserCookie(user);
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json(
      { error: "Failed to create session." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearSessionUserCookie();
  return NextResponse.json({ ok: true });
}
