import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(companyId: string, userId: string, dto: CreateReportDto) {
    const reportCode = `REP-${Date.now()}-${uuidv4().substring(0, 4)}`;

    return this.prisma.report.create({
      data: {
        companyId,
        generatedBy: userId,
        reportCode,
        reportName: dto.reportName,
        reportType: dto.reportType as any,
        format: dto.format,
        description: dto.description,
      },
    });
  }

  async findAll(companyId: string, query: QueryReportsDto) {
    const where: any = { companyId };
    
    if (query.type) {
      where.reportType = query.type;
    }

    return this.prisma.report.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
      include: { creator: { select: { email: true, firstName: true, lastName: true } } }
    });
  }

  async generateAnalyticsSnapshot(companyId: string) {
    // Generate an analytics snapshot by aggregating data
    const activeAssetsCount = await this.prisma.equipment.count({
      where: { companyId, status: 'active' }
    });
    
    const totalAssetsCount = await this.prisma.equipment.count({
      where: { companyId }
    });

    const maintenanceAssetsCount = await this.prisma.equipment.count({
      where: { companyId, status: 'maintenance' }
    });

    const openWorkOrders = await this.prisma.workOrder.count({
      where: { companyId, status: { in: ['open', 'in_progress', 'scheduled'] } }
    });

    const completedWorkOrders = await this.prisma.workOrder.count({
      where: { companyId, status: 'completed' }
    });

    const criticalAlerts = await this.prisma.alert.count({
      where: { companyId, status: 'active', priority: 'critical' }
    });

    // Simplified aggregation values for now
    const uptimePercentage = 99.5;
    const averageHealthScore = 95.0;
    const monthlyCost = 12500.0;
    
    return this.prisma.analyticsSnapshot.create({
      data: {
        companyId,
        snapshotDate: new Date(),
        totalAssets: totalAssetsCount,
        activeAssets: activeAssetsCount,
        assetsUnderMaintenance: maintenanceAssetsCount,
        completedWorkOrders,
        openWorkOrders,
        criticalAlerts,
        uptimePercentage,
        averageHealthScore,
        monthlyCost,
      }
    });
  }

  async getAnalyticsSnapshots(companyId: string) {
    return this.prisma.analyticsSnapshot.findMany({
      where: { companyId },
      orderBy: { snapshotDate: 'desc' },
      take: 30, // Last 30 snapshots
    });
  }
}
