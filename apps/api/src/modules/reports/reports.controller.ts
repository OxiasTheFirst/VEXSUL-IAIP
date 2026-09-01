import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto, QueryReportsDto } from './dto/report.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  create(@CurrentUser() user: any, @Body() createReportDto: CreateReportDto) {
    return this.reportsService.create(user.companyId, user.id, createReportDto);
  }

  @Get()
  findAll(@CurrentUser() user: any, @Query() query: QueryReportsDto) {
    return this.reportsService.findAll(user.companyId, query);
  }

  @Post('analytics/snapshot')
  generateSnapshot(@CurrentUser() user: any) {
    return this.reportsService.generateAnalyticsSnapshot(user.companyId);
  }

  @Get('analytics/snapshots')
  getSnapshots(@CurrentUser() user: any) {
    return this.reportsService.getAnalyticsSnapshots(user.companyId);
  }
}
