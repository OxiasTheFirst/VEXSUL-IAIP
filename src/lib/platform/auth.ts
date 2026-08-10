/**
 * JWT session store — Architecture V3 · Volume 4 ("Authentication").
 *
 * Holds the access/refresh token pair plus the resolved tenant + role so that
 * `http.ts` can attach credentials and the UI can gate features via `rbac.ts`.
 * Persistence is intentionally pluggable: today it is in-memory + sessionStorage,
 * production may switch to httpOnly cookies without touching feature code.
 */
import type { Role } from "./rbac";

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  companyId: string;
  role: Role;
};

const STORAGE_KEY = "vexsul.session";

type Listener = (session: Session | null) => void;

let session: Session | null = null;
let listeners: Listener[] = [];
let refreshInFlight: Promise<boolean> | null = null;

function persist() {
  if (typeof window === "undefined") return;
  if (session) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else window.sessionStorage.removeItem(STORAGE_KEY);
}

function emit() {
  for (const l of listeners) l(session);
}

export const authStore = {
  hydrate(): Session | null {
    if (typeof window === "undefined") return null;
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        session = JSON.parse(raw) as Session;
      } catch {
        session = null;
      }
      emit();
    }
    return session;
  },

  getSession: () => session,

  setSession(next: Session | null) {
    session = next;
    persist();
    emit();
  },

  subscribe(listener: Listener) {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  },

  /**
   * Single-flight refresh. Wired to `POST /auth/refresh` once the backend is
   * deployed; returns false while running against the simulation runtime.
   */
  async refresh(): Promise<boolean> {
    if (!session?.refreshToken) return false;
    refreshInFlight ??= (async () => {
      try {
        return false; // backend not deployed — see docs/BACKEND.md
      } finally {
        refreshInFlight = null;
      }
    })();
    return refreshInFlight;
  },

  clear() {
    authStore.setSession(null);
  },
};
