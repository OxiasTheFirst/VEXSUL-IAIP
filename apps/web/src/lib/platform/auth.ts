/**
 * JWT session store — Architecture V3 · Volume 4 ("Authentication").
 *
 * Holds the access/refresh token pair plus the resolved tenant + role so that
 * `http.ts` can attach credentials and the UI can gate features via `rbac.ts`.
 * Persistence is intentionally pluggable: today it is in-memory + sessionStorage,
 * production may switch to httpOnly cookies without touching feature code.
 */
import type { Role } from "./rbac";
import { platformConfig } from "./config";
import { endpoints } from "./endpoints";
import { userService } from "@/lib/services/user-service";
import { equipmentService } from "@/lib/services/equipment-service";
import { deviceService } from "@/lib/services/device-service";

export type UserProfile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  employeeNumber?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  avatarUrl?: string | null;
  status: string;
  companyId: string;
  siteId?: string | null;
  roleId: string;
  role: {
    id: string;
    name: string;
    description?: string | null;
    isSystem: boolean;
  };
  company?: {
    id: string;
    name: string;
    code: string;
    logoUrl?: string | null;
  };
  site?: {
    id: string;
    name: string;
    code: string;
  } | null;
  permissions: string[];
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  userId: string;
  companyId: string;
  role: Role;
  user?: UserProfile;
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
   * Single-flight refresh wired to `POST /api/v1/auth/refresh`.
   */
  async refresh(): Promise<boolean> {
    if (!session?.refreshToken) return false;
    refreshInFlight ??= (async () => {
      try {
        const url = `${platformConfig.apiBaseUrl.replace(/\/$/, "")}${endpoints.auth.refresh}`;
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ refreshToken: session?.refreshToken }),
        });

        if (!res.ok) {
          authStore.clear();
          return false;
        }

        const json = await res.json();
        const data = json?.data;
        if (!data?.accessToken || !session) {
          authStore.clear();
          return false;
        }

        authStore.setSession({
          ...session,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken ?? session.refreshToken,
          expiresAt: Date.now() + (data.expiresIn ?? 3600) * 1000,
        });
        return true;
      } catch {
        authStore.clear();
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
    return refreshInFlight;
  },

  clear() {
    userService.clearCache();
    equipmentService.clearCache();
    deviceService.clearCache();
    if (typeof window !== "undefined") {
      window.sessionStorage.clear();
      window.localStorage.clear();
    }
    authStore.setSession(null);
  },
};

