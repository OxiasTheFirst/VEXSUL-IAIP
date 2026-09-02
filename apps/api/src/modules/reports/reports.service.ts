import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(companyId: string, userId: string, dto: CreateReportDto) {
    const reportCode = `REP-${Date.now()}-${randomUUID().substring(0, 4)}`;

    return this.prisma.client.report.create({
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

    return this.prisma.client.report.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
      include: { creator: { select: { email: true, firstName: true, lastName: true } } }
    });
  }

  async generateAnalyticsSnapshot(companyId: string) {
    // Generate an analytics snapshot by aggregating data
    const activeAssetsCount = await this.prisma.client.equipment.count({
      where: { companyId, operationalStatus: 'active' }
    });
    
    const totalAssetsCount = await this.prisma.client.equipment.count({
      where: { companyId }
    });

    const maintenanceAssetsCount = await this.prisma.client.equipment.count({
      where: { companyId, operationalStatus: 'maintenance' }
    });

    const openWorkOrders = await this.prisma.client.workOrder.count({
      where: { companyId, status: { in: ['pending', 'assigned', 'in_progress'] } }
    });

    const completedWorkOrders = await this.prisma.client.workOrder.count({
      where: { companyId, status: 'completed' }
    });

    const criticalAlerts = await this.prisma.client.alert.count({
      where: { companyId, status: 'active', priority: 'critical' }
    });

    // IMPORTANT: DEMO / MOCK FINANCIAL DATA
    // The following financial metrics are explicitly mocked for demonstration purposes.
    // The architecture does not yet define real financial data sources or ERP integrations.
    // Do not present these as real business financial data.
    const uptimePercentage = 99.5;
    const averageHealthScore = 95.0;
    const monthlyCost = 12500.0;
    
    return this.prisma.client.analyticsSnapshot.create({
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
    return this.prisma.client.analyticsSnapshot.findMany({
      where: { companyId },
      orderBy: { snapshotDate: 'desc' },
      take: 30, // Last 30 snapshots
    });
  }
}
