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
import { EquipmentService } from "./equipment.service";
import { CreateEquipmentDto } from "./dto/create-equipment.dto";
import { QueryEquipmentDto } from "./dto/query-equipment.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { CurrentUser, AuthenticatedUser } from "../auth/decorators/current-user.decorator";
import { Public } from "../auth/decorators/public.decorator";

/**
 * Equipment Controller — handles /api/v1/equipment and /api/v1/equipment/:id
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Equipment")
 */
@Controller("equipment")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  async list(
    @Query() query: QueryEquipmentDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const tenantCompanyId = user?.role === "super_admin" ? undefined : user?.companyId;
    const result = await this.equipmentService.findAll(query, tenantCompanyId);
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
    const item = await this.equipmentService.findById(id, tenantCompanyId);
    return {
      data: item,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateEquipmentDto,
    @CurrentUser() user?: AuthenticatedUser,
  ) {
    const item = await this.equipmentService.create(dto, user?.companyId);
    return {
      data: item,
    };
  }
}

/**
 * Equipment Categories Controller — handles /api/v1/equipment-categories
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Equipment")
 */
@Controller("equipment-categories")
export class EquipmentCategoriesController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  @Public()
  async list() {
    const categories = await this.equipmentService.findCategories();
    return {
      data: categories,
    };
  }
}

