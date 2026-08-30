import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { EquipmentService } from "./equipment.service";
import { CreateEquipmentDto } from "./dto/create-equipment.dto";
import { QueryEquipmentDto } from "./dto/query-equipment.dto";

/**
 * Equipment Controller — handles /api/v1/equipment and /api/v1/equipment/:id
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Equipment")
 */
@Controller("equipment")
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  async list(@Query() query: QueryEquipmentDto) {
    const result = await this.equipmentService.findAll(query);
    return {
      data: result.data,
      meta: result.meta,
    };
  }

  @Get(":id")
  async getById(@Param("id") id: string) {
    const item = await this.equipmentService.findById(id);
    return {
      data: item,
    };
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateEquipmentDto) {
    const item = await this.equipmentService.create(dto);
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
  async list() {
    const categories = await this.equipmentService.findCategories();
    return {
      data: categories,
    };
  }
}
