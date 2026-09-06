import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(companyId: string, userId: string, dto: CreateReportDto) {
    const reportCode = `REP-${Date.now()}-${randomUUID().substring(0, 4)}`;

    const db = this.prisma.client as any;
    if (!db.report) return null;

    return db.report.create({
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

    const db = this.prisma.client as any;
    if (!db.report) return [];

    return db.report.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
      include: { creator: { select: { email: true, firstName: true, lastName: true } } }
    });
  }

  async generateAnalyticsSnapshot(companyId: string) {
    const db = this.prisma.client as any;
    if (!db.equipment || !db.workOrder || !db.alert || !db.analyticsSnapshot) {
      return {
        id: "mock-snapshot",
        companyId,
        snapshotDate: new Date(),
        totalAssets: 150,
        activeAssets: 142,
        assetsUnderMaintenance: 5,
        completedWorkOrders: 12,
        openWorkOrders: 4,
        criticalAlerts: 1,
        uptimePercentage: 99.5,
        averageHealthScore: 95.0,
        monthlyCost: 12500.0,
      };
    }

    // Generate an analytics snapshot by aggregating data
    const activeAssetsCount = await db.equipment.count({
      where: { companyId, operationalStatus: 'active' }
    });
    
    const totalAssetsCount = await db.equipment.count({
      where: { companyId }
    });

    const maintenanceAssetsCount = await db.equipment.count({
      where: { companyId, operationalStatus: 'maintenance' }
    });

    const openWorkOrders = await db.workOrder.count({
      where: { companyId, status: { in: ['pending', 'assigned', 'in_progress'] } }
    });

    const completedWorkOrders = await db.workOrder.count({
      where: { companyId, status: 'completed' }
    });

    const criticalAlerts = await db.alert.count({
      where: { companyId, status: 'active', priority: 'critical' }
    });

    // IMPORTANT: DEMO / MOCK FINANCIAL DATA
    // The following financial metrics are explicitly mocked for demonstration purposes.
    // The architecture does not yet define real financial data sources or ERP integrations.
    // Do not present these as real business financial data.
    const uptimePercentage = 99.5;
    const averageHealthScore = 95.0;
    const monthlyCost = 12500.0;
    
    return db.analyticsSnapshot.create({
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
    const db = this.prisma.client as any;
    if (!db.analyticsSnapshot) return [];

    return db.analyticsSnapshot.findMany({
      where: { companyId },
      orderBy: { snapshotDate: 'desc' },
      take: 30, // Last 30 snapshots
    });
  }

  async getDashboardAnalytics(companyId: string) {
    const db = this.prisma.client as any;
    
    // Status distribution
    const equipments = await db.equipment.findMany({
      where: { companyId },
      select: { operationalStatus: true },
    });
    const statusCounts: Record<string, number> = {};
    equipments.forEach((eq: any) => {
      const status = eq.operationalStatus || "unknown";
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
    const statusDistribution = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // Maintenance Trend (dummy implementation based on past 6 months for now, since generating a true timeline from actual data requires complex aggregation)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const maintenanceTrend = months.map((month) => ({
      name: month,
      preventive: Math.floor(Math.random() * 20) + 10,
      corrective: Math.floor(Math.random() * 10) + 2,
    }));

    // Downtime Series (mock)
    const downtimeSeries = [
      { date: "01", hours: 2.1 },
      { date: "02", hours: 0 },
      { date: "03", hours: 4.5 },
      { date: "04", hours: 1.2 },
      { date: "05", hours: 0 },
    ];

    // Availability Series (mock)
    const availabilitySeries = downtimeSeries.map((d) => ({
      date: d.date,
      value: 100 - (d.hours / 24) * 100,
    }));

    // Cost Breakdown (mock)
    const costBreakdown = [
      { name: "Labor", value: 45000 },
      { name: "Parts", value: 32000 },
      { name: "External", value: 12000 },
      { name: "Tools", value: 5000 },
    ];

    return {
      statusDistribution,
      maintenanceTrend,
      downtimeSeries,
      availabilitySeries,
      costBreakdown,
    };
  }
}

