"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Snapshot } from "@/lib/progress";
import { api, type Rewards } from "@/lib/client/api";
import { setSfx, sfx } from "@/lib/client/sfx";

export type Toast = { id: number; kind: "xp" | "level" | "badge" | "info"; title: string; body?: string };

type Ctx = {
  me: Snapshot | null;
  refresh: () => Promise<Snapshot | null>;
  celebrate: (r?: Rewards | null, o?: { quiet?: boolean }) => void;
  toast: (t: Omit<Toast, "id">) => void;
  toasts: Toast[];
  setSettings: (p: Partial<Snapshot["user"]["settings"]>) => Promise<void>;
};
const AppCtx = createContext<Ctx | null>(null);

export function AppState({ children }: { children: React.ReactNode }) {
  const [me, setMe] = useState<Snapshot | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const refresh = useCallback(async () => {
    try { const s = await api<Snapshot>("/api/me"); setMe(s); setSfx(s.user.settings.sfx); return s; } catch { return null; }
  }, []);
  useEffect(() => { if (!/^\/(signin|join)/.test(location.pathname)) void refresh(); }, [refresh]);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = nextId.current++;
    setToasts((x) => [...x, { ...t, id }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), t.kind === "level" || t.kind === "badge" ? 5200 : 2600);
  }, []);

  const celebrate = useCallback((r?: Rewards | null, o?: { quiet?: boolean }) => {
    if (!r) return;
    if (r.xp > 0 && !o?.quiet) { toast({ kind: "xp", title: `+${r.xp} XP`, body: r.shards ? `+${r.shards} shards` : undefined }); sfx("xp"); }
    if (r.levelUp) { setTimeout(() => { toast({ kind: "level", title: `Level ${r.levelUp!.level}`, body: (r.levelUp!.level - 1) % 2 === 0 ? `New title: ${r.levelUp!.title}` : "The path climbs on" }); sfx("levelUp"); }, 500); }
    r.badges.forEach((b, i) => setTimeout(() => { toast({ kind: "badge", title: b.name, body: b.desc }); sfx("badge"); }, 900 + i * 700));
    void refresh();
  }, [toast, refresh]);

  const setSettings = useCallback(async (p: Partial<Snapshot["user"]["settings"]>) => {
    setMe((m) => (m ? { ...m, user: { ...m.user, settings: { ...m.user.settings, ...p } } } : m));
    if (p.sfx !== undefined) setSfx(p.sfx);
    await api("/api/settings", { method: "PATCH", json: p });
  }, []);

  const v = useMemo(() => ({ me, refresh, celebrate, toast, toasts, setSettings }), [me, refresh, celebrate, toast, toasts, setSettings]);
  return <AppCtx.Provider value={v}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp outside AppState");
  return c;
}
