import { endpoints } from "@/lib/platform/endpoints";
export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: string;
  branch: string;
  status: "active" | "invited";
}

const NETWORK_DELAY_MS = 200;
function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let store: PlatformUser[] = [];

export const userService = {
  /** GET /users */
  async list(): Promise<PlatformUser[]> {
    return delay([...store]);
  },

  /** GET /users/:id */
  async get(id: string): Promise<PlatformUser | undefined> {
    return delay(store.find((u) => u.id === id));
  },

  /** POST /users (invite) */
  async invite(input: { name: string; email: string; role: string; branch: string }): Promise<PlatformUser> {
    const record: PlatformUser = { id: `U${store.length + 1}`, status: "invited", ...input };
    store = [record, ...store];
    return delay(record, 350);
  },

  endpointsContract: endpoints.users,
  
  /** Clear local in-memory cache */
  clearCache() {
    store = [];
  },
};
