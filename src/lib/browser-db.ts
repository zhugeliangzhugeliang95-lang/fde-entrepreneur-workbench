"use client";
import { createClient } from "@supabase/supabase-js";

let connection: ReturnType<typeof connect> | undefined;

async function connect() {
  const response = await fetch("/api/config", { cache: "no-store" });
  if (!response.ok) throw Error("账户服务暂时无法连接。");
  const { url, key, aiReady, synthesisReady, gatewayMode, localPersistence } = await response.json();
  return {
    db: url && key ? createClient(String(url), String(key)) : null,
    ai: !!aiReady,
    synthesisReady: synthesisReady !== false,
    gatewayMode: String(gatewayMode || "fde_synthesis_engine"),
    localPersistence: localPersistence !== false
  };
}

export function resetBrowserConnection() {
  connection = undefined;
}

export function browserConnection() {
  connection ??= connect().catch(error => {
    connection = undefined;
    throw error;
  });
  return connection;
}
