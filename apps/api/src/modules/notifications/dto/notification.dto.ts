import { IsString, IsOptional, IsUUID, IsEnum, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  READ = 'read',
}

export class QueryNotificationsDto {
  @IsOptional()
  @IsEnum(NotificationStatus)
  status?: NotificationStatus;

  @IsOptional()
  @IsEnum(NotificationChannel)
  channel?: NotificationChannel;
}

export class NotificationResponse {
  id: string;
  companyId: string;
  alertId?: string;
  title: string;
  message: string;
  channel: string;
  status: string;
  recipientType: string;
  recipientIdentifier: string;
  scheduledAt?: Date;
  sentAt?: Date;
  readAt?: Date;
  createdAt: Date;
}
