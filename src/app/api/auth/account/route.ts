import { NextResponse } from "next/server";
import { SessionUserPayload, setSessionUserCookie } from "@/lib/sessionCookie";
import {
  createAuthenticatedUserSupabaseClient,
  createPasswordSalt,
  getSupabaseDiagnosticsSummary,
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

interface PostgrestErrorLike {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

function buildDiagnosticErrorMessage(
  err: PostgrestErrorLike | null | undefined,
  hasServiceRole: boolean
): { userError: string; reasonCode: string } {
  const code = err?.code || "UNKNOWN";
  const msg = err?.message || "Database request failed.";

  if (code === "42P01" || code === "PGRST205") {
    return {
      reasonCode: "schema_missing_rubric_users",
      userError:
        "Supabase table 'public.rubric_users' does not exist yet. Open Supabase SQL Editor and run supabase/migrations/001_init.sql.",
    };
  }

  if (code === "42501") {
    return {
      reasonCode: hasServiceRole
        ? "rls_or_grant_denied"
        : "missing_service_role_key_rls_blocked",
      userError: hasServiceRole
        ? "Supabase denied table access (42501). Re-run supabase/migrations/001_init.sql to apply GRANT privileges on public.rubric_users."
        : "Supabase Row-Level Security blocked registration (42501) because SUPABASE_SERVICE_ROLE_KEY is missing or set to the anon key. Add your Supabase service_role (or sb_secret_) key as SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables and redeploy.",
    };
  }

  if (
    msg.toLowerCase().includes("invalid api key") ||
    msg.toLowerCase().includes("jwt") ||
    code === "PGRST301"
  ) {
    return {
      reasonCode: "invalid_supabase_key",
      userError:
        "Supabase rejected the configured API key. Verify NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables.",
    };
  }

  return {
    reasonCode: `supabase_error_${code}`,
    userError: `Supabase registration error [${code}]: ${msg}`,
  };
}

function jsonWithDiagHeaders(
  payload: Record<string, unknown>,
  options: {
    status?: number;
    storageMode: "supabase" | "local";
    keyRole?: string;
    reason?: string;
  }
) {
  const headers = new Headers();
  headers.set("X-Rubric-Storage-Mode", options.storageMode);
  if (options.keyRole) {
    headers.set("X-Rubric-Key-Role", options.keyRole);
  }
  if (options.reason) {
    headers.set("X-Rubric-Supabase-Reason", options.reason.slice(0, 140));
  }
  return NextResponse.json(payload, {
    status: options.status ?? 200,
    headers,
  });
}

/**
 * Non-sensitive health check endpoint (`GET /api/auth/account`) to verify
 * live Supabase configuration, key role (`service_role` vs `anon`), and
 * `public.rubric_users` table reachability without exposing any secrets or user data.
 */
export async function GET() {
  const diag = getSupabaseDiagnosticsSummary();
  const supabase = getSupabaseServerClient();

  if (!diag.configured || !supabase) {
    return jsonWithDiagHeaders(
      {
        ...diag,
        rubricUsersReachable: false,
      },
      {
        storageMode: "local",
        keyRole: diag.effectiveKeyRole,
        reason: "env_not_configured",
      }
    );
  }

  const { count, error } = await supabase
    .from("rubric_users")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("[Rubric /api/auth/account GET] Health check error:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
      urlHost: diag.urlHost,
      effectiveKeyRole: diag.effectiveKeyRole,
    });

    const mapped = buildDiagnosticErrorMessage(error, diag.hasServiceRoleKey);
    return jsonWithDiagHeaders(
      {
        ...diag,
        rubricUsersReachable: false,
        tableError: {
          code: error.code,
          message: error.message,
        },
        actionRequired: mapped.userError,
      },
      {
        storageMode: "local",
        keyRole: diag.effectiveKeyRole,
        reason: mapped.reasonCode,
      }
    );
  }

  return jsonWithDiagHeaders(
    {
      ...diag,
      rubricUsersReachable: true,
      userCountVisibleToServer: count ?? 0,
    },
    {
      storageMode: "supabase",
      keyRole: diag.effectiveKeyRole,
    }
  );
}

export async function POST(request: Request) {
  const cfg = getSupabaseServerConfig();
  const diag = getSupabaseDiagnosticsSummary();

  if (!cfg) {
    console.warn(
      "[Rubric /api/auth/account] Supabase environment variables are not configured in server runtime; using local fallback.",
      {
        hasUrl: diag.hasUrl,
        hint: diag.hint,
      }
    );
    return jsonWithDiagHeaders(
      {
        configured: false,
        storageMode: "local",
        supabaseReason: diag.hint,
      },
      {
        storageMode: "local",
        keyRole: "none",
        reason: "env_not_configured",
      }
    );
  }

  if (cfg.warnings.length > 0) {
    console.warn("[Rubric /api/auth/account] Configuration warnings:", {
      urlHost: cfg.urlHost,
      keyRole: cfg.keyRole,
      hasServiceRole: cfg.hasServiceRole,
      warnings: cfg.warnings,
    });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return jsonWithDiagHeaders(
      {
        configured: false,
        storageMode: "local",
        supabaseReason: "Could not initialize Supabase server client.",
      },
      {
        storageMode: "local",
        keyRole: cfg.keyRole,
        reason: "client_init_failed",
      }
    );
  }

  try {
    const body = (await request.json()) as AccountRequestBody;
    const action = body.action;

    // ------------------------------------------------------------------------
    // 1. 1-Click Demo Account
    // ------------------------------------------------------------------------
    if (action === "demo") {
      const demoEmail = "demo@rubric.dev";
      const { data: existingDemo, error: findErr } = await supabase
        .from("rubric_users")
        .select("id, name, email, created_at, is_demo")
        .eq("email", demoEmail)
        .maybeSingle();

      if (findErr) {
        console.error(
          "[Rubric /api/auth/account] Demo lookup error in rubric_users:",
          {
            code: findErr.code,
            message: findErr.message,
            details: findErr.details,
            hint: findErr.hint,
            urlHost: cfg.urlHost,
            keyRole: cfg.keyRole,
          }
        );
        const mapped = buildDiagnosticErrorMessage(findErr, cfg.hasServiceRole);
        return jsonWithDiagHeaders(
          {
            configured: false,
            storageMode: "local",
            supabaseReason: mapped.userError,
          },
          {
            storageMode: "local",
            keyRole: cfg.keyRole,
            reason: mapped.reasonCode,
          }
        );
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
          console.error(
            "[Rubric /api/auth/account] Demo insert into rubric_users failed:",
            {
              code: insertErr?.code,
              message: insertErr?.message,
              details: insertErr?.details,
              hint: insertErr?.hint,
              urlHost: cfg.urlHost,
              keyRole: cfg.keyRole,
            }
          );
          const mapped = buildDiagnosticErrorMessage(
            insertErr,
            cfg.hasServiceRole
          );
          return jsonWithDiagHeaders(
            {
              configured: false,
              storageMode: "local",
              supabaseReason: mapped.userError,
            },
            {
              storageMode: "local",
              keyRole: cfg.keyRole,
              reason: mapped.reasonCode,
            }
          );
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

      return jsonWithDiagHeaders(
        {
          configured: true,
          storageMode: "supabase",
          user: sessionUser,
          progress,
        },
        {
          storageMode: "supabase",
          keyRole: cfg.keyRole,
        }
      );
    }

    // ------------------------------------------------------------------------
    // 2. Account Registration (`signup`)
    // ------------------------------------------------------------------------
    if (action === "signup") {
      const cleanName = (body.name ?? "").trim();
      const cleanEmail = (body.email ?? "").trim().toLowerCase();
      const password = body.password ?? "";

      if (cleanName.length < 2) {
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            error: "Please enter your name (at least 2 characters).",
          },
          { status: 400, storageMode: "supabase", keyRole: cfg.keyRole }
        );
      }
      if (!cleanEmail.includes("@") || cleanEmail.length < 5) {
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            error: "Please enter a valid email address.",
          },
          { status: 400, storageMode: "supabase", keyRole: cfg.keyRole }
        );
      }
      if (password.length < 6) {
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            error: "Password must be at least 6 characters long.",
          },
          { status: 400, storageMode: "supabase", keyRole: cfg.keyRole }
        );
      }

      const salt = createPasswordSalt();
      const passwordHash = hashPasswordServer(password, salt);

      // Path A: Service-role key is available -> direct RLS-bypassing lookup + insert
      if (cfg.hasServiceRole) {
        const { data: existing, error: checkErr } = await supabase
          .from("rubric_users")
          .select("id")
          .eq("email", cleanEmail)
          .maybeSingle();

        if (checkErr) {
          console.error(
            "[Rubric /api/auth/account] Pre-signup lookup failed on rubric_users:",
            {
              code: checkErr.code,
              message: checkErr.message,
              details: checkErr.details,
              hint: checkErr.hint,
              urlHost: cfg.urlHost,
              keyRole: cfg.keyRole,
            }
          );
          const mapped = buildDiagnosticErrorMessage(
            checkErr,
            cfg.hasServiceRole
          );
          return jsonWithDiagHeaders(
            {
              configured: true,
              storageMode: "local",
              error: mapped.userError,
              supabaseReason: mapped.reasonCode,
            },
            {
              status: 500,
              storageMode: "local",
              keyRole: cfg.keyRole,
              reason: mapped.reasonCode,
            }
          );
        }

        if (existing) {
          return jsonWithDiagHeaders(
            {
              configured: true,
              storageMode: "supabase",
              error:
                "An account with this email already exists. Please sign in.",
            },
            { status: 409, storageMode: "supabase", keyRole: cfg.keyRole }
          );
        }

        // Link to Supabase Auth (`auth.users`) when possible; non-fatal if already in auth.users
        let authUserId: string | null = null;
        try {
          const { data: authCreated, error: authCreateErr } =
            await supabase.auth.admin.createUser({
              email: cleanEmail,
              password,
              email_confirm: true,
              user_metadata: { name: cleanName },
            });

          if (authCreateErr) {
            console.warn(
              "[Rubric /api/auth/account] auth.admin.createUser note (continuing with rubric_users insert):",
              {
                message: authCreateErr.message,
                status: authCreateErr.status,
              }
            );
          } else {
            authUserId = authCreated?.user?.id ?? null;
          }
        } catch (authExc) {
          console.warn(
            "[Rubric /api/auth/account] auth.admin.createUser threw (continuing with rubric_users insert):",
            authExc instanceof Error ? authExc.message : "unknown"
          );
        }

        const insertPayload: Record<string, unknown> = {
          name: cleanName,
          email: cleanEmail,
          password_hash: passwordHash,
          password_salt: salt,
          is_demo: false,
        };
        if (authUserId) {
          insertPayload.auth_user_id = authUserId;
        }

        let { data: created, error: createErr } = await supabase
          .from("rubric_users")
          .insert(insertPayload)
          .select("id, name, email, created_at, is_demo")
          .single();

        // Retry without auth_user_id if auth_user_id triggered a FK/unique edge case
        if (createErr && authUserId && createErr.code !== "23505") {
          console.warn(
            "[Rubric /api/auth/account] Retrying rubric_users insert without auth_user_id after error:",
            { code: createErr.code, message: createErr.message }
          );
          const retry = await supabase
            .from("rubric_users")
            .insert({
              name: cleanName,
              email: cleanEmail,
              password_hash: passwordHash,
              password_salt: salt,
              is_demo: false,
            })
            .select("id, name, email, created_at, is_demo")
            .single();
          created = retry.data;
          createErr = retry.error;
        }

        if (createErr || !created) {
          if (createErr?.code === "23505") {
            return jsonWithDiagHeaders(
              {
                configured: true,
                storageMode: "supabase",
                error:
                  "An account with this email already exists. Please sign in.",
              },
              { status: 409, storageMode: "supabase", keyRole: cfg.keyRole }
            );
          }

          console.error(
            "[Rubric /api/auth/account] Failed to insert user into public.rubric_users:",
            {
              code: createErr?.code,
              message: createErr?.message,
              details: createErr?.details,
              hint: createErr?.hint,
              urlHost: cfg.urlHost,
              keyRole: cfg.keyRole,
            }
          );

          const mapped = buildDiagnosticErrorMessage(
            createErr,
            cfg.hasServiceRole
          );
          return jsonWithDiagHeaders(
            {
              configured: true,
              storageMode: "local",
              error: mapped.userError,
              supabaseReason: mapped.reasonCode,
            },
            {
              status: 500,
              storageMode: "local",
              keyRole: cfg.keyRole,
              reason: mapped.reasonCode,
            }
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

        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            user: sessionUser,
            progress: {},
          },
          {
            storageMode: "supabase",
            keyRole: cfg.keyRole,
          }
        );
      }

      // Path B: Only `anon` key is configured (no service_role key)
      // Attempt Supabase Auth `signUp` to obtain an authenticated user JWT so `auth.uid() = auth_user_id` satisfies RLS!
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp(
        {
          email: cleanEmail,
          password,
          options: {
            data: { name: cleanName },
          },
        }
      );

      if (signUpErr) {
        console.error(
          "[Rubric /api/auth/account] Anon-mode supabase.auth.signUp error:",
          {
            message: signUpErr.message,
            status: signUpErr.status,
            urlHost: cfg.urlHost,
          }
        );
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            error: signUpErr.message || "Could not register account.",
          },
          {
            status: 400,
            storageMode: "supabase",
            keyRole: cfg.keyRole,
            reason: "auth_signup_failed",
          }
        );
      }

      const authUid = signUpData?.user?.id ?? null;
      const accessToken = signUpData?.session?.access_token ?? null;
      const writeClient = accessToken
        ? createAuthenticatedUserSupabaseClient(accessToken) ?? supabase
        : supabase;

      const { data: created, error: createErr } = await writeClient
        .from("rubric_users")
        .insert({
          auth_user_id: authUid,
          name: cleanName,
          email: cleanEmail,
          password_hash: passwordHash,
          password_salt: salt,
          is_demo: false,
        })
        .select("id, name, email, created_at, is_demo")
        .single();

      if (createErr || !created) {
        console.error(
          "[Rubric /api/auth/account] Anon-mode insert into public.rubric_users failed (SUPABASE_SERVICE_ROLE_KEY is missing!):",
          {
            code: createErr?.code,
            message: createErr?.message,
            details: createErr?.details,
            hint: createErr?.hint,
            hasAuthSession: Boolean(accessToken),
            urlHost: cfg.urlHost,
            keyRole: cfg.keyRole,
          }
        );

        const mapped = buildDiagnosticErrorMessage(createErr, false);
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "local",
            error: mapped.userError,
            supabaseReason: mapped.reasonCode,
          },
          {
            status: 500,
            storageMode: "local",
            keyRole: cfg.keyRole,
            reason: mapped.reasonCode,
          }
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

      return jsonWithDiagHeaders(
        {
          configured: true,
          storageMode: "supabase",
          user: sessionUser,
          progress: {},
        },
        {
          storageMode: "supabase",
          keyRole: cfg.keyRole,
        }
      );
    }

    // ------------------------------------------------------------------------
    // 3. Account Sign-In (`signin`)
    // ------------------------------------------------------------------------
    if (action === "signin") {
      const cleanEmail = (body.email ?? "").trim().toLowerCase();
      const password = body.password ?? "";

      if (cfg.hasServiceRole) {
        const { data: found, error: findErr } = await supabase
          .from("rubric_users")
          .select(
            "id, name, email, password_hash, password_salt, created_at, is_demo"
          )
          .eq("email", cleanEmail)
          .maybeSingle();

        if (findErr) {
          console.error(
            "[Rubric /api/auth/account] Sign-in lookup error on rubric_users:",
            {
              code: findErr.code,
              message: findErr.message,
              details: findErr.details,
              hint: findErr.hint,
              urlHost: cfg.urlHost,
              keyRole: cfg.keyRole,
            }
          );
          const mapped = buildDiagnosticErrorMessage(
            findErr,
            cfg.hasServiceRole
          );
          return jsonWithDiagHeaders(
            {
              configured: true,
              storageMode: "local",
              error: mapped.userError,
              supabaseReason: mapped.reasonCode,
            },
            {
              status: 500,
              storageMode: "local",
              keyRole: cfg.keyRole,
              reason: mapped.reasonCode,
            }
          );
        }

        if (!found) {
          return jsonWithDiagHeaders(
            {
              configured: true,
              storageMode: "supabase",
              error:
                "No account found for that email. Create an account or try the Demo Account!",
            },
            { status: 401, storageMode: "supabase", keyRole: cfg.keyRole }
          );
        }

        if (found.password_hash && found.password_salt) {
          const candidate = hashPasswordServer(password, found.password_salt);
          if (candidate !== found.password_hash) {
            return jsonWithDiagHeaders(
              {
                configured: true,
                storageMode: "supabase",
                error: "Incorrect password. Please try again.",
              },
              { status: 401, storageMode: "supabase", keyRole: cfg.keyRole }
            );
          }
        } else {
          const { error: authErr } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });
          if (authErr) {
            return jsonWithDiagHeaders(
              {
                configured: true,
                storageMode: "supabase",
                error: "Incorrect email or password.",
              },
              { status: 401, storageMode: "supabase", keyRole: cfg.keyRole }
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

        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            user: sessionUser,
            progress,
          },
          {
            storageMode: "supabase",
            keyRole: cfg.keyRole,
          }
        );
      }

      // Anon-only sign-in path via Supabase Auth session
      const { data: authSignIn, error: authErr } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (authErr || !authSignIn?.user || !authSignIn?.session?.access_token) {
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "supabase",
            error: authErr?.message || "Incorrect email or password.",
          },
          { status: 401, storageMode: "supabase", keyRole: cfg.keyRole }
        );
      }

      const authedClient =
        createAuthenticatedUserSupabaseClient(
          authSignIn.session.access_token
        ) ?? supabase;

      let { data: profileRow } = await authedClient
        .from("rubric_users")
        .select("id, name, email, created_at, is_demo")
        .eq("auth_user_id", authSignIn.user.id)
        .maybeSingle();

      if (!profileRow) {
        const fallbackName =
          String(
            authSignIn.user.user_metadata?.name || cleanEmail.split("@")[0]
          ).trim() || "Python Learner";
        const salt = createPasswordSalt();
        const passwordHash = hashPasswordServer(password, salt);
        const inserted = await authedClient
          .from("rubric_users")
          .insert({
            auth_user_id: authSignIn.user.id,
            name: fallbackName.length >= 2 ? fallbackName : "Python Learner",
            email: cleanEmail,
            password_hash: passwordHash,
            password_salt: salt,
            is_demo: false,
          })
          .select("id, name, email, created_at, is_demo")
          .maybeSingle();
        profileRow = inserted.data ?? null;
      }

      if (!profileRow) {
        return jsonWithDiagHeaders(
          {
            configured: true,
            storageMode: "local",
            error:
              "Signed into Supabase Auth, but could not access public.rubric_users. Set SUPABASE_SERVICE_ROLE_KEY in Netlify Environment Variables.",
          },
          {
            status: 500,
            storageMode: "local",
            keyRole: cfg.keyRole,
            reason: "missing_service_role_key_rls_blocked",
          }
        );
      }

      const sessionUser: SessionUserPayload = {
        id: profileRow.id,
        name: profileRow.name,
        email: profileRow.email,
        createdAt: profileRow.created_at,
        isDemo: profileRow.is_demo,
        storageMode: "supabase",
      };

      await setSessionUserCookie(sessionUser);
      const progress = await loadUserProgressFromSupabase(profileRow.id);

      return jsonWithDiagHeaders(
        {
          configured: true,
          storageMode: "supabase",
          user: sessionUser,
          progress,
        },
        {
          storageMode: "supabase",
          keyRole: cfg.keyRole,
        }
      );
    }

    return jsonWithDiagHeaders(
      {
        configured: true,
        storageMode: "supabase",
        error: "Unsupported auth action.",
      },
      { status: 400, storageMode: "supabase", keyRole: cfg.keyRole }
    );
  } catch (err) {
    console.error("[Rubric /api/auth/account] Unhandled exception:", err);
    return jsonWithDiagHeaders(
      {
        configured: true,
        storageMode: "local",
        error: "Authentication service error.",
      },
      {
        status: 500,
        storageMode: "local",
        keyRole: cfg.keyRole,
        reason: "unhandled_exception",
      }
    );
  }
}
