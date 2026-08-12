import { endpoints } from "@/lib/platform/endpoints";
import { notifications } from "@/lib/mock-data";

export type Notification = (typeof notifications)[number];

let store: Notification[] = [...notifications];
const NETWORK_DELAY_MS = 180;
function delay<T>(value: T, ms = NETWORK_DELAY_MS): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export const notificationService = {
  /** GET /notifications */
  async list(): Promise<Notification[]> {
    return delay([...store]);
  },

  /** POST /notifications/:id/read */
  async markRead(id: string): Promise<void> {
    store = store.map((n) => (n.id === id ? { ...n, read: true } : n));
    return delay(undefined, 120);
  },

  /** Mark every notification read in one call — used by "Mark all as read". */
  async markAllRead(): Promise<void> {
    store = store.map((n) => ({ ...n, read: true }));
    return delay(undefined, 150);
  },

  endpointsContract: endpoints.notifications,
};
