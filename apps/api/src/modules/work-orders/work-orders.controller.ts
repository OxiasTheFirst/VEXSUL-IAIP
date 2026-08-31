import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { WorkOrdersService } from "./work-orders.service";
import { CreateWorkOrderDto } from "./dto/create-work-order.dto";
import { QueryWorkOrderDto } from "./dto/query-work-order.dto";
import { AssignWorkOrderDto } from "./dto/assign-work-order.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { CurrentUser, AuthenticatedUser } from "../auth/decorators/current-user.decorator";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";

@Controller("work-orders")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Get()
  @RequirePermissions("workorder.read")
  async list(
    @Query() query: QueryWorkOrderDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    return await this.workOrdersService.findAll(query, tenantCompanyId);
  }

  @Get(":id")
  @RequirePermissions("workorder.read")
  async getById(
    @Param("id") id: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.workOrdersService.findById(id, tenantCompanyId);
    return { data: item };
  }

  @Post()
  @RequirePermissions("workorder.write")
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateWorkOrderDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.workOrdersService.create(dto, tenantCompanyId);
    return { data: item };
  }

  @Post(":id/assign")
  @RequirePermissions("workorder.assign")
  async assign(
    @Param("id") id: string,
    @Body() dto: AssignWorkOrderDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.workOrdersService.assign(id, dto.assigneeId, tenantCompanyId);
    return { data: item };
  }

  @Post(":id/close")
  @RequirePermissions("workorder.close")
  async close(
    @Param("id") id: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.workOrdersService.close(id, tenantCompanyId);
    return { data: item };
  }
}
