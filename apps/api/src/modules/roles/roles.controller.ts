import { Controller, Get, UseGuards } from "@nestjs/common";
import { RolesService } from "./roles.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../auth/guards/permissions.guard";
import { RequirePermissions } from "../auth/decorators/require-permissions.decorator";

/**
 * Roles Controller — handles /api/v1/roles
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Users, Roles & Permissions")
 */
@Controller("roles")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions("user.read")
  async listRoles() {
    const data = await this.rolesService.findAllRoles();
    return {
      data,
    };
  }
}

/**
 * Permissions Controller — handles /api/v1/permissions
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Users, Roles & Permissions")
 */
@Controller("permissions")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PermissionsController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @RequirePermissions("user.read")
  async listPermissions() {
    const data = await this.rolesService.findAllPermissions();
    return {
      data,
    };
  }
}
