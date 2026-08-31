import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from "@nestjs/common";
import { MaintenanceService } from "./maintenance.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { CurrentUser, AuthenticatedUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";

@Controller("maintenance")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get("plans")
  @RequirePermissions("maintenance.read")
  async getPlans(@CurrentUser() user?: AuthenticatedUser) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    return await this.maintenanceService.findPlans(tenantCompanyId);
  }

  @Get("logs")
  @RequirePermissions("maintenance.read")
  async getLogs(@CurrentUser() user?: AuthenticatedUser) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    return await this.maintenanceService.findLogs(tenantCompanyId);
  }

  @Get("schedule")
  @RequirePermissions("maintenance.read")
  async getSchedule(@CurrentUser() user?: AuthenticatedUser) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    return await this.maintenanceService.findSchedule(tenantCompanyId);
  }

  @Post("schedule")
  @RequirePermissions("maintenance.write")
  async addSchedule(
    @Body() dto: { equipmentId: string; scheduledDate: string; priority: string; title: string },
    @CurrentUser() user?: AuthenticatedUser
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.maintenanceService.createSchedule(dto, tenantCompanyId);
    return { data: item };
  }
}
