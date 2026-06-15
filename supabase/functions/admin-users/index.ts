import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 200, headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Verify caller is authenticated
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authErr } = await callerClient.auth.getUser();
    if (authErr || !user) return json({ error: "Unauthorized" }, 401);

    const admin = createClient(supabaseUrl, serviceRoleKey);
    const { data: callerProfile } = await admin
      .from("users")
      .select("role")
      .eq("auth_id", user.id)
      .maybeSingle();

    const callerRole = callerProfile?.role as string | undefined;
    if (!callerRole || !["admin", "super_admin"].includes(callerRole)) {
      return json({ error: "Forbidden" }, 403);
    }

    const isSuperAdmin = callerRole === "super_admin";

    const body = await req.json();
    const { action } = body;

    // ── Helper: reject if target is super_admin and caller is not super_admin ──
    async function guardTarget(authId: string): Promise<Response | null> {
      if (isSuperAdmin) return null; // super_admin can target anyone
      const { data: target } = await admin
        .from("users")
        .select("role")
        .eq("auth_id", authId)
        .maybeSingle();
      if (target?.role === "super_admin") {
        return json({ error: "Forbidden" }, 403);
      }
      return null;
    }

    // ── Create user ──────────────────────────────────────────────────
    if (action === "create-user") {
      const { email, password, name, role, status } = body;
      if (!email || !password) return json({ error: "email and password required" }, 400);

      // Disallow creating super_admin accounts via this function
      if (role === "super_admin") return json({ error: "Forbidden" }, 403);

      const { data: newAuth, error: createErr } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { name: name || email.split("@")[0] },
      });
      if (createErr) return json({ error: createErr.message }, 400);

      const { error: profileErr } = await admin.from("users").insert({
        auth_id: newAuth.user.id,
        email,
        name: name || email.split("@")[0],
        phone: "",
        province: "未知",
        role: role ?? "user",
        status: status ?? "active",
      });
      if (profileErr) {
        await admin.auth.admin.deleteUser(newAuth.user.id);
        return json({ error: profileErr.message }, 400);
      }
      return json({ success: true, userId: newAuth.user.id });
    }

    // ── Delete user ──────────────────────────────────────────────────
    if (action === "delete-user") {
      const { authId } = body;
      if (!authId) return json({ error: "authId required" }, 400);
      const guard = await guardTarget(authId);
      if (guard) return guard;
      await admin.from("users").delete().eq("auth_id", authId);
      await admin.auth.admin.deleteUser(authId);
      return json({ success: true });
    }

    // ── Reset password ───────────────────────────────────────────────
    if (action === "reset-password") {
      const { authId, newPassword } = body;
      if (!authId || !newPassword) return json({ error: "authId and newPassword required" }, 400);
      const guard = await guardTarget(authId);
      if (guard) return guard;
      const { error } = await admin.auth.admin.updateUserById(authId, { password: newPassword });
      if (error) return json({ error: error.message }, 400);
      return json({ success: true });
    }

    return json({ error: "Unknown action" }, 400);
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
});
