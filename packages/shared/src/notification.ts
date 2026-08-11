/**
 * Notification/alert types — from docs/architecture/DATABASE_ARCHITECTURE_V3.md §5
 * (`notifications`, `alerts` tables).
 */

export type NotificationChannel = "in_app" | "email" | "sms" | "push";

export type NotificationStatus = "pending" | "sent" | "delivered" | "failed" | "read";

export type AlertPriority = "low" | "medium" | "high" | "critical";

export type AlertStatus = "active" | "acknowledged" | "resolved";

export type NotificationType = {
  id: string;
  title: string;
  message: string;
  channel: NotificationChannel;
  status: NotificationStatus;
  createdAt: string; // ISO 8601 UTC
};
