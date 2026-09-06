import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @RequirePermissions('report.write')
  create(@CurrentUser() user: any, @Body() createReportDto: CreateReportDto) {
    return this.reportsService.create(user.companyId, user.id, createReportDto);
  }

  @Get()
  @RequirePermissions('report.read')
  findAll(@CurrentUser() user: any, @Query() query: QueryReportsDto) {
    return this.reportsService.findAll(user.companyId, query);
  }

  @Post('analytics/snapshot')
  @RequirePermissions('report.write')
  generateSnapshot(@CurrentUser() user: any) {
    return this.reportsService.generateAnalyticsSnapshot(user.companyId);
  }

  @Get('analytics/snapshots')
  @RequirePermissions('report.read')
  getSnapshots(@CurrentUser() user: any) {
    return this.reportsService.getAnalyticsSnapshots(user.companyId);
  }

  @Get('analytics/dashboard')
  @RequirePermissions('report.read')
  getDashboardAnalytics(@CurrentUser() user: any) {
    return this.reportsService.getDashboardAnalytics(user.companyId);
  }
}
