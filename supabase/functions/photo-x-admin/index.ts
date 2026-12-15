import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

const PROJECT_ID = "photo-x-153ae";
const ADMIN_EMAIL = "lov96275@gmail.com";
const ISSUER = "https://securetoken.google.com/" + PROJECT_ID;
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token || token === authHeader) return json({ error: "Sign in required" }, 401);

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: ISSUER,
      audience: PROJECT_ID,
    });

    if (payload.email !== ADMIN_EMAIL || payload.email_verified !== true) {
      return json({ error: "Super Admin access denied" }, 403);
    }

    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) return json({ error: "Admin backend secrets are not configured" }, 500);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
    const { data: folders, error: folderError } = await admin.storage.from("photo-x-media").list("", {
      limit: 1000,
      sortBy: { column: "name", order: "asc" },
    });
    if (folderError) throw folderError;

    const users = [];
    let totalFiles = 0;
    let totalBytes = 0;

    for (const folder of (folders || []).filter((x) => !x.id)) {
      const uid = folder.name;
      const { data: objects, error } = await admin.storage.from("photo-x-media").list(uid, {
        limit: 1000,
        sortBy: { column: "created_at", order: "desc" },
      });
      if (error) throw error;

      const files = [];
      for (const obj of objects || []) {
        if (!obj.id) continue;
        const path = uid + "/" + obj.name;
        const { data: signed, error: signError } = await admin.storage.from("photo-x-media").createSignedUrl(path, 300);
        files.push({
          name: obj.name,
          path,
          size: Number(obj.metadata?.size || 0),
          contentType: obj.metadata?.mimetype || "",
          createdAt: obj.created_at || null,
          url: signError ? null : signed?.signedUrl || null,
        });
        totalFiles++;
        totalBytes += Number(obj.metadata?.size || 0);
      }
      users.push({ uid, fileCount: files.length, files });
    }

    return json({ success: true, totalUsers: users.length, totalFiles, totalBytes, users });
  } catch (error) {
    console.error("photo-x-admin:", error);
    return json({ error: error?.message || "Admin request failed" }, 500);
  }
});

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}
