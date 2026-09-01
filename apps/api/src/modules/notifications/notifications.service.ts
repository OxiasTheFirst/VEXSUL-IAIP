import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { QueryNotificationsDto } from './dto/notification.dto';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(companyId: string, query: QueryNotificationsDto) {
    const where: any = { companyId };
    
    if (query.status) {
      where.status = query.status;
    }
    if (query.channel) {
      where.channel = query.channel;
    }

    const notifications = await this.prisma.client.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50, // simple pagination for now
    });

    return notifications;
  }

  async markAsRead(companyId: string, id: string) {
    const notification = await this.prisma.client.notification.findFirst({
      where: { id, companyId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    return this.prisma.client.notification.update({
      where: { id },
      data: {
        status: 'read',
        readAt: new Date(),
      },
    });
  }
}
