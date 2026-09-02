import { api } from "@/lib/platform/http";
import { endpoints } from "@/lib/platform/endpoints";

export interface Notification {
  id: string;
  title: string;
  message: string;
  channel: string;
  status: string;
  createdAt: string;
  readAt?: string;
}

export const notificationService = {
  /** GET /notifications */
  async list(): Promise<Notification[]> {
    try {
      const response = await api.get<Notification[]>(endpoints.notifications.list);
      return Array.isArray(response) ? response : [];
    } catch (err) {
      console.warn("[notificationService] Failed to fetch notifications", err);
      return [];
    }
  },

  /** PATCH /notifications/:id/read */
  async markRead(id: string): Promise<void> {
    try {
      await api.patch(endpoints.notifications.markRead(id));
    } catch (err) {
      console.warn(`[notificationService] Failed to mark notification ${id} as read`, err);
    }
  },

  /** Mark every notification read in one call */
  async markAllRead(): Promise<void> {
    // Currently the backend doesn't have a single /read-all endpoint,
    // but we can fetch them and mark them one by one, or let the backend add it later.
    // For Phase 5A, we will do a best effort or leave as a no-op until backend supports it.
    console.warn("[notificationService] markAllRead requires backend support");
  },

  endpointsContract: endpoints.notifications,
};
