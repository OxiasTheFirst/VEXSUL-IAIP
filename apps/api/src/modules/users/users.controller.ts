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
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";
import { CurrentUser, AuthenticatedUser } from "../auth/decorators/current-user.decorator";

/**
 * Users Controller — handles /api/v1/users
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Users, Roles & Permissions")
 */
@Controller("users")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @RequirePermissions("user.read")
  async list(@Query() query: QueryUserDto) {
    const result = await this.usersService.findAll(query);
    return {
      data: result.data,
      meta: result.meta,
    };
  }

  @Get(":id")
  @RequirePermissions("user.read")
  async getById(@Param("id") id: string) {
    const item = await this.usersService.findById(id);
    return {
      data: item,
    };
  }

  @Post()
  @RequirePermissions("user.write")
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateUserDto, @CurrentUser() user: AuthenticatedUser) {
    const item = await this.usersService.create(dto, user?.companyId);
    return {
      data: item,
    };
  }
}
