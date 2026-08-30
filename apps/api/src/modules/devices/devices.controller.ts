import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { DevicesService } from "./devices.service";
import { CreateDeviceDto } from "./dto/create-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { QueryDeviceDto } from "./dto/query-device.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { CurrentUser, AuthenticatedUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";

/**
 * Devices Controller — handles /api/v1/devices
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Devices")
 */
@Controller("devices")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  async list(
    @Query() query: QueryDeviceDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const result = await this.devicesService.findAll(query, tenantCompanyId);
    return {
      data: result.data,
      meta: result.meta,
    };
  }

  @Get(":id")
  async getById(
    @Param("id") id: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const item = await this.devicesService.findById(id, tenantCompanyId);
    return {
      data: item,
    };
  }

  @Get(":id/status")
  async getStatus(
    @Param("id") id: string,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const status = await this.devicesService.getStatus(id, tenantCompanyId);
    return {
      data: status,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateDeviceDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const item = await this.devicesService.create(dto, user?.companyId);
    return {
      data: item,
    };
  }

  @Patch(":id")
  async update(
    @Param("id") id: string,
    @Body() dto: UpdateDeviceDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const item = await this.devicesService.update(id, dto, user?.companyId);
    return {
      data: item,
    };
  }
}

/**
 * Device Types Controller — handles /api/v1/device-types
 */
@Controller("device-types")
export class DeviceTypesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  @Public()
  async list() {
    const types = await this.devicesService.findTypes();
    return {
      data: types,
    };
  }
}
