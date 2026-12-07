import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hasConfirmedEmail } from "../_shared/hub-invitation-rules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const userId = claimsData.claims.sub;
    const { memberId, action } = await req.json();

    if (!memberId || !["accept", "reject"].includes(action)) {
      return new Response(JSON.stringify({ error: "memberId e action válidos são obrigatórios" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    const { data: invitation, error: fetchErr } = await adminClient
      .from("workspace_members")
      .select("id, owner_id, member_user_id, status, role, email")
      .eq("id", memberId)
      .maybeSingle();

    if (fetchErr || !invitation) {
      return new Response(JSON.stringify({ error: "Convite não encontrado" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (invitation.member_user_id !== userId) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (invitation.status !== "pending") {
      return new Response(JSON.stringify({ error: "Este convite não está pendente." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "accept") {
      const { data: authData, error: authError } = await adminClient.auth.admin.getUserById(userId);
      const authUser = authData?.user;
      const confirmedEmail = hasConfirmedEmail(authUser as any);
      const emailMatches = String(authUser?.email || "").trim().toLowerCase() === String(invitation.email || "").trim().toLowerCase();
      if (authError || !authUser || !confirmedEmail || !emailMatches) {
        return new Response(JSON.stringify({ error: "Confirme o e-mail do convite antes de aceitá-lo." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error: updErr } = await adminClient
        .from("workspace_members")
        .update({ status: "active" })
        .eq("id", memberId);
      if (updErr) {
        return new Response(JSON.stringify({ error: updErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    } else {
      const { error: delErr } = await adminClient
        .from("workspace_members")
        .delete()
        .eq("id", memberId);
      if (delErr) {
        return new Response(JSON.stringify({ error: delErr.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Audit log (best-effort)
    try {
      await adminClient.from("hub_audit_log").insert({
        actor_user_id: userId,
        owner_id: invitation.owner_id,
        action: action === "accept" ? "invitation_accepted" : "invitation_rejected",
        resource_type: "workspace_member",
        resource_id: memberId,
        payload: { role: invitation.role },
      });
    } catch (e) {
      console.error("audit log failed:", e);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
