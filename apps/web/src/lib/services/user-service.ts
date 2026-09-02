import { endpoints } from "@/lib/platform/endpoints";
const users = [
  { id: "U1", name: "Adebayo Ogunleye", email: "a.ogunleye@primelift.ng", role: "Lead Technician", branch: "Apapa DC-1", status: "active" },
  { id: "U2", name: "Chioma Nwosu", email: "c.nwosu@primelift.ng", role: "Technician", branch: "Apapa DC-1", status: "active" },
  { id: "U3", name: "Ibrahim Musa", email: "i.musa@primelift.ng", role: "Reliability Engineer", branch: "Onitsha Yard", status: "active" },
  { id: "U4", name: "Esther Udo", email: "e.udo@primelift.ng", role: "Site Supervisor", branch: "Port Harcourt Terminal", status: "active" },
  { id: "U5", name: "Chinedu Okafor", email: "c.okafor@primelift.ng", role: "Technician", branch: "Ikeja DC-2", status: "active" },
  { id: "U6", name: "Samuel Adeyemi", email: "s.adeyemi@primelift.ng", role: "Maintenance Planner", branch: "Ogun Plant", status: "invited" },
  { id: "U7", name: "Amina Bello", email: "a.bello@primelift.ng", role: "AGV Specialist", branch: "Onitsha Yard", status: "active" },
];

export type PlatformUser = Omit<(typeof users)[number], "status"> & { status: "active" | "invited" };

const NETWORK_DELAY_MS = 200;
function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

let store: PlatformUser[] = [...users] as PlatformUser[];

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
};
