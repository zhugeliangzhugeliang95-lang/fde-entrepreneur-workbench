"use client";
import { browserConnection, resetBrowserConnection } from "@/lib/browser-db";
import { LOCAL_TOKEN_KEY } from "@/lib/atlas/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { resources, existingReferences, type Resource } from "@/lib/field-resources";
import local from "@/data/public-catalog.json";
import { levels, type Catalog, type Profile, type Job, type Case, type Asset, type Level } from "@/lib/model";

export const initial = local as Catalog;
export type Connection = ReturnType<typeof useConnection>;
const PREVIEW_KEY = "fde_preview_access_level";

function mergeById<T extends { id: string }>(primary: T[], fallback: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of primary) map.set(item.id, item);
  for (const item of fallback) {
    const prev = map.get(item.id);
    map.set(item.id, prev ? { ...item, ...prev } : item);
  }
  return [...map.values()];
}

export function useConnection() {
  const [db, setDb] = useState<SupabaseClient | null>(null);
  const [catalog, setCatalog] = useState<Catalog>(initial);
  const [references, setReferences] = useState<Resource[]>(resources);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [localToken, setLocalTokenState] = useState("");
  const [ai, setAi] = useState(false);
  const [gatewayMode, setGatewayMode] = useState("fde_synthesis_engine");
  const [ready, setReady] = useState(false);
  const [revision, setRevision] = useState(0);
  const [previewLevel, setPreviewState] = useState<Level>("certified_l3");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREVIEW_KEY) as Level | null;
      if (saved && levels.includes(saved)) setPreviewState(saved);
      const tok = localStorage.getItem(LOCAL_TOKEN_KEY) || "";
      if (tok) setLocalTokenState(tok);
    } catch {}
  }, []);

  const setPreviewLevel = (lvl: Level) => {
    setPreviewState(lvl);
    try {
      localStorage.setItem(PREVIEW_KEY, lvl);
    } catch {}
  };

  const setLocalToken = useCallback((tok: string) => {
    setLocalTokenState(tok);
    try {
      if (tok) localStorage.setItem(LOCAL_TOKEN_KEY, tok);
      else localStorage.removeItem(LOCAL_TOKEN_KEY);
    } catch {}
  }, []);

  // Load runtime config
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) setReady(true);
    }, 9000);
    (async () => {
      try {
        const c = await browserConnection();
        if (active) {
          setAi(c.ai);
          setGatewayMode(c.gatewayMode);
          setDb(c.db);
        }
      } catch {
      } finally {
        clearTimeout(timer);
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [revision]);

  // Hydrate local auth account when localToken is present
  useEffect(() => {
    if (!localToken) return;
    let active = true;
    fetch("/api/account", {
      headers: { Authorization: "Bearer " + localToken },
      cache: "no-store"
    })
      .then(async r => {
        if (!r.ok) {
          if (r.status === 401 && active) {
            setLocalToken("");
            setUserId("");
            setEmail("");
            setProfile(null);
          }
          return null;
        }
        return r.json();
      })
      .then(data => {
        if (active && data?.profile) {
          setUserId(data.profile.id);
          setEmail(data.profile.email);
          setProfile(data.profile as Profile);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [localToken, revision, setLocalToken]);

  // Supabase auth listener when cloud DB is configured and no localToken overrides it
  useEffect(() => {
    if (!db || localToken) return;
    const sub = db.auth.onAuthStateChange((_event, s) => {
      setUserId(s?.user.id || "");
      setEmail(s?.user.email || "");
      setProfile(null);
      setRevision(n => n + 1);
    });
    return () => sub.data.subscription.unsubscribe();
  }, [db, localToken]);

  useEffect(() => {
    let active = true;
    if (db && userId && !localToken) {
      db.from("users_profiles")
        .select("display_name,access_level,tech_stack,credit_score")
        .eq("user_id", userId)
        .single()
        .then(({ data }) => {
          if (active) setProfile(data as Profile | null);
        });
    }
    return () => {
      active = false;
    };
  }, [db, userId, localToken, revision]);

  useEffect(() => {
    if (!db) return;
    let active = true;
    db.from("fde_reference_materials")
      .select("id,type,title,publisher,url,language,topic,takeaway,access,keyword,originalUrl:wechat_url")
      .order("display_order")
      .then(({ data, error }) => {
        if (active && !error && data) setReferences([...(data as Resource[]), ...existingReferences]);
      });
    return () => {
      active = false;
    };
  }, [db]);

  useEffect(() => {
    if (!db) return;
    let active = true;
    async function load() {
      const client = db!;
      const [j, c, a, ind, dep] = await Promise.all([
        client.from("fde_jobs").select("*").eq("is_demo", false),
        client.from("ai_cases").select("*").eq("is_demo", false),
        client.rpc("fde_asset_headers"),
        client.from("fde_industries").select("code,label"),
        client.from("fde_departments").select("code,label")
      ]);
      if (!active || c.error || a.error) return;
      const labs = (rows: { code: string; label: string }[] | null) => Object.fromEntries((rows || []).map(v => [v.code, v.label]));
      const il = labs(ind.data);
      const dl = labs(dep.data);
      const dbJobs: Job[] = (j.data || []).map(x => ({
        ...initial.jobs.find(s => s.id === x.source_key),
        id: x.source_key,
        title: x.title,
        company: x.company,
        city: x.city,
        kind: x.job_type,
        min: x.salary_min_cny,
        max: x.salary_max_cny,
        months: x.salary_months,
        skills: x.skills || [],
        url: x.original_url,
        description: x.description_md || ""
      }));
      const dbCases: Case[] = (c.data || []).map(x => ({
        ...initial.cases.find(s => s.id === x.source_key),
        id: x.source_key,
        title: x.title,
        industry: il[x.industry_code] || x.industry_code,
        department: dl[x.department_code] || x.department_code,
        source: x.source_type,
        publisher: x.publisher,
        urls: x.original_urls,
        pain: x.pain_point,
        solution: x.solution_md,
        outcome: x.outcome_summary,
        transfer: x.migration_scenario,
        tech: x.tech_stack,
        question: x.field_question,
        deliverable: x.field_deliverable,
        documentedFde: x.fde_participation_confirmed
      }));
      const dbAssets: Asset[] = (a.data || []).map((x: Asset) => ({
        ...initial.assets.find(s => s.id === x.id),
        ...x,
        urls: initial.assets.find(s => s.id === x.id)?.urls || []
      }));
      setCatalog({
        jobs: mergeById(dbJobs, initial.jobs),
        cases: mergeById(dbCases, initial.cases),
        assets: mergeById(dbAssets, initial.assets)
      });
    }
    load().catch(() => {});
    return () => {
      active = false;
    };
  }, [db]);

  const authAction = async (payload: { mode: "login" | "register" | "quick" | "logout"; email?: string; password?: string; quickRole?: "l3" | "vip" | "free" }) => {
    if (payload.mode === "logout") {
      if (localToken) {
        await fetch("/api/auth", {
          method: "POST",
          headers: { Authorization: "Bearer " + localToken, "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "logout", token: localToken })
        }).catch(() => {});
        setLocalToken("");
      } else if (db) {
        await db.auth.signOut();
      }
      setUserId("");
      setEmail("");
      setProfile(null);
      setRevision(n => n + 1);
      window.dispatchEvent(new Event("focus"));
      return;
    }
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "认证失败");
    if (data.token && data.user) {
      setLocalToken(data.token);
      setUserId(data.user.id);
      setEmail(data.user.email);
      setProfile(data.user as Profile);
      setRevision(n => n + 1);
      window.dispatchEvent(new Event("focus"));
    }
  };

  const refreshConfig = () => {
    resetBrowserConnection();
    setRevision(n => n + 1);
  };

  const effectiveLevel: Level = userId ? profile?.access_level || "free" : previewLevel;
  return {
    db,
    catalog,
    references,
    profile,
    userId,
    email,
    localToken,
    ai,
    gatewayMode,
    ready,
    effectiveLevel,
    previewLevel,
    setPreviewLevel,
    authAction,
    refreshConfig,
    refresh: () => setRevision(n => n + 1)
  };
}

export async function getActiveBearer(con: Connection): Promise<string> {
  if (con.localToken) return con.localToken;
  const s = await con.db?.auth.getSession();
  return s?.data.session?.access_token || "";
}

export async function authedFetch(con: Connection, path: string, body?: unknown, method: "GET" | "POST" = "POST") {
  const token = await getActiveBearer(con);
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = "Bearer " + token;
  if (method === "POST") headers["Content-Type"] = "application/json";
  return fetch(path, {
    method,
    headers,
    body: method === "POST" ? JSON.stringify(body ?? {}) : undefined,
    cache: "no-store"
  });
}
