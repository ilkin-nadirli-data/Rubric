import { NextResponse } from "next/server";
import { SessionUserPayload, setSessionUserCookie } from "@/lib/sessionCookie";
import {
  createPasswordSalt,
  getSupabaseServerClient,
  getSupabaseServerConfig,
  hashPasswordServer,
  loadUserProgressFromSupabase,
} from "@/lib/supabase/server";

interface AccountRequestBody {
  action?: "signup" | "signin" | "demo";
  name?: string;
  email?: string;
  password?: string;
}

export async function POST(request: Request) {
  const cfg = getSupabaseServerConfig();
  if (!cfg) {
    // Cleanly inform client to use local fallback storage when Supabase env vars aren't set yet
    return NextResponse.json({ configured: false });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false });
  }

  try {
    const body = (await request.json()) as AccountRequestBody;
    const action = body.action;

    if (action === "demo") {
      const demoEmail = "demo@rubric.dev";
      const { data: existingDemo, error: findErr } = await supabase
        .from("rubric_users")
        .select("id, name, email, created_at, is_demo")
        .eq("email", demoEmail)
        .maybeSingle();

      // If schema hasn't been run in Supabase yet, gracefully fall back to local mode
      if (findErr && findErr.code === "42P01") {
        console.warn(
          "[Rubric Supabase] rubric_users table not found yet (run supabase/migrations/001_init.sql). Falling back to local storage."
        );
        return NextResponse.json({ configured: false });
      }

      let userRow = existingDemo;
      if (!userRow) {
        const salt = createPasswordSalt();
        const passwordHash = hashPasswordServer("rubric-demo", salt);
        const { data: inserted, error: insertErr } = await supabase
          .from("rubric_users")
          .insert({
            name: "Demo Explorer",
            email: demoEmail,
            password_hash: passwordHash,
            password_salt: salt,
            is_demo: true,
          })
          .select("id, name, email, created_at, is_demo")
          .single();

        if (insertErr || !inserted) {
          console.warn(
            "[Rubric Supabase] Demo insert error, using local fallback:",
            insertErr?.message
          );
          return NextResponse.json({ configured: false });
        }
        userRow = inserted;
      }

      const sessionUser: SessionUserPayload = {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        createdAt: userRow.created_at,
        isDemo: true,
        storageMode: "supabase",
      };

      await setSessionUserCookie(sessionUser);
      const progress = await loadUserProgressFromSupabase(userRow.id);

      return NextResponse.json({
        configured: true,
        user: sessionUser,
        progress,
      });
    }

    if (action === "signup") {
      const cleanName = (body.name ?? "").trim();
      const cleanEmail = (body.email ?? "").trim().toLowerCase();
      const password = body.password ?? "";

      if (cleanName.length < 2) {
        return NextResponse.json(
          {
            configured: true,
            error: "Please enter your name (at least 2 characters).",
          },
          { status: 400 }
        );
      }
      if (!cleanEmail.includes("@") || cleanEmail.length < 5) {
        return NextResponse.json(
          { configured: true, error: "Please enter a valid email address." },
          { status: 400 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          {
            configured: true,
            error: "Password must be at least 6 characters long.",
          },
          { status: 400 }
        );
      }

      const { data: existing, error: checkErr } = await supabase
        .from("rubric_users")
        .select("id")
        .eq("email", cleanEmail)
        .maybeSingle();

      if (checkErr && checkErr.code === "42P01") {
        console.warn(
          "[Rubric Supabase] rubric_users table not created yet. Falling back to local storage."
        );
        return NextResponse.json({ configured: false });
      }

      if (existing) {
        return NextResponse.json(
          {
            configured: true,
            error: "An account with this email already exists. Please sign in.",
          },
          { status: 409 }
        );
      }

      // Optionally register in Supabase Auth when service_role key is present
      let authUserId: string | null = null;
      if (cfg.hasServiceRole) {
        try {
          const { data: authCreated } = await supabase.auth.admin.createUser({
            email: cleanEmail,
            password,
            email_confirm: true,
            user_metadata: { name: cleanName },
          });
          authUserId = authCreated?.user?.id ?? null;
        } catch {
          // Non-fatal if user already exists in auth.users
        }
      }

      const salt = createPasswordSalt();
      const passwordHash = hashPasswordServer(password, salt);

      const { data: created, error: createErr } = await supabase
        .from("rubric_users")
        .insert({
          auth_user_id: authUserId,
          name: cleanName,
          email: cleanEmail,
          password_hash: passwordHash,
          password_salt: salt,
          is_demo: false,
        })
        .select("id, name, email, created_at, is_demo")
        .single();

      if (createErr || !created) {
        // If anon key blocked by RLS because service role isn't set yet, fall back gracefully
        if (createErr?.code === "42501") {
          return NextResponse.json({ configured: false });
        }
        return NextResponse.json(
          {
            configured: true,
            error: createErr?.message || "Could not create account.",
          },
          { status: 500 }
        );
      }

      const sessionUser: SessionUserPayload = {
        id: created.id,
        name: created.name,
        email: created.email,
        createdAt: created.created_at,
        isDemo: false,
        storageMode: "supabase",
      };

      await setSessionUserCookie(sessionUser);

      return NextResponse.json({
        configured: true,
        user: sessionUser,
        progress: {},
      });
    }

    if (action === "signin") {
      const cleanEmail = (body.email ?? "").trim().toLowerCase();
      const password = body.password ?? "";

      const { data: found, error: findErr } = await supabase
        .from("rubric_users")
        .select(
          "id, name, email, password_hash, password_salt, created_at, is_demo"
        )
        .eq("email", cleanEmail)
        .maybeSingle();

      if (findErr && (findErr.code === "42P01" || findErr.code === "42501")) {
        return NextResponse.json({ configured: false });
      }

      if (!found) {
        return NextResponse.json(
          {
            configured: true,
            error:
              "No account found for that email. Create an account or try the Demo Account!",
          },
          { status: 401 }
        );
      }

      if (found.password_hash && found.password_salt) {
        const candidate = hashPasswordServer(password, found.password_salt);
        if (candidate !== found.password_hash) {
          return NextResponse.json(
            {
              configured: true,
              error: "Incorrect password. Please try again.",
            },
            { status: 401 }
          );
        }
      } else {
        const { error: authErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authErr) {
          return NextResponse.json(
            {
              configured: true,
              error: "Incorrect email or password.",
            },
            { status: 401 }
          );
        }
      }

      const sessionUser: SessionUserPayload = {
        id: found.id,
        name: found.name,
        email: found.email,
        createdAt: found.created_at,
        isDemo: found.is_demo,
        storageMode: "supabase",
      };

      await setSessionUserCookie(sessionUser);
      const progress = await loadUserProgressFromSupabase(found.id);

      return NextResponse.json({
        configured: true,
        user: sessionUser,
        progress,
      });
    }

    return NextResponse.json(
      { configured: true, error: "Unsupported auth action." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[Rubric /api/auth/account] Error:", err);
    return NextResponse.json(
      { configured: true, error: "Authentication service error." },
      { status: 500 }
    );
  }
}
