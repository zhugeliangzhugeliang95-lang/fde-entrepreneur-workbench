import { browserConnection } from "@/lib/browser-db";

export const LOCAL_TOKEN_KEY = "fde_local_token";

export function getLocalToken(): string {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem(LOCAL_TOKEN_KEY) || "" : "";
  } catch {
    return "";
  }
}

export async function fieldFetch(url: string, init: RequestInit = {}) {
  const { db: client } = await browserConnection();
  const supaSession = client ? (await client.auth.getSession()).data.session : null;
  const localToken = getLocalToken();

  // If connected to cloud Supabase with an active Supabase session (and not using a local session), use Supabase RPC
  if (client && supaSession && !localToken) {
    if (init.method !== "POST" && new URL(url, location.href).searchParams.get("view") === "session") {
      const accountKey = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("workbench-atlas|" + supaSession.user.id)))
      )
        .slice(0, 12)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
      return Response.json({ signedIn: true, accountKey });
    }
    const respond = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
    const writing = init.method === "POST";
    const payload = writing ? JSON.parse(String(init.body)) : Object.fromEntries(new URL(url, location.href).searchParams);
    const { data, error, status } = await client.rpc("fde_atlas_request", { writing, payload });
    if (error) return respond({ error: status === 401 ? "登录已过期，请重新登录。" : "走访数据暂时无法读取，请重试。" }, status === 401 ? 401 : 503);
    return respond(data, data?.error ? data.status || 400 : 200);
  }

  // Otherwise route seamlessly to our built-in persistent /api/field backend!
  const headers = new Headers(init.headers || {});
  if (localToken) headers.set("Authorization", "Bearer " + localToken);
  if (init.method === "POST" && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(url, { ...init, headers, cache: "no-store" });
}

export function loginHref(hash: string) {
  return "/?tab=me&returnAtlas=" + encodeURIComponent(hash.replace(/^#/, ""));
}
