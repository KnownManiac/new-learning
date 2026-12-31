"use client";
export class ApiError extends Error { constructor(public status: number, msg: string) { super(msg); } }

export async function api<T = unknown>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const r = await fetch(path, {
    ...rest,
    method: rest.method ?? (json !== undefined ? "POST" : "GET"),
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...(rest.headers ?? {}) },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  if (r.status === 401 && typeof window !== "undefined" && !/^\/(signin|join)/.test(location.pathname)) {
    location.href = "/signin";
  }
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new ApiError(r.status, (j as { error?: string }).error ?? r.statusText);
  }
  return r.json() as Promise<T>;
}

export type Rewards = { xp: number; shards: number; badges: { id: string; name: string; desc: string }[]; levelUp: null | { level: number; title: string }; totalXp: number; streak: number };
