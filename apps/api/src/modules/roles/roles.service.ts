import { Injectable, InternalServerErrorException, Logger } from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { PermissionResponse, RoleResponse } from "./dto/role-response.dto";

@Injectable()
export class RolesService {
  private readonly logger = new Logger(RolesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAllRoles(): Promise<RoleResponse[]> {
    try {
      const db = this.prisma.client as any;
      if (!db.role) {
        return [];
      }

      const roles = await db.role.findMany({
        orderBy: { name: "asc" },
        include: {
          rolePermissions: {
            include: {
              permission: true,
            },
          },
        },
      });

      return roles.map((role: any) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        isSystem: role.isSystem,
        createdAt: role.createdAt,
        permissions: role.rolePermissions?.map((rp: any) => ({
          id: rp.permission.id,
          module: rp.permission.module,
          action: rp.permission.action,
          name: rp.permission.name,
          description: rp.permission.description,
        })),
      }));
    } catch (error) {
      this.logger.error("Error retrieving roles", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve roles");
    }
  }

  async findAllPermissions(): Promise<PermissionResponse[]> {
    try {
      const db = this.prisma.client as any;
      if (!db.permission) {
        return [];
      }

      const permissions = await db.permission.findMany({
        orderBy: [{ module: "asc" }, { action: "asc" }],
      });

      return permissions.map((p: any) => ({
        id: p.id,
        module: p.module,
        action: p.action,
        name: p.name,
        description: p.description,
      }));
    } catch (error) {
      this.logger.error("Error retrieving permissions", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve permissions");
    }
  }
}
