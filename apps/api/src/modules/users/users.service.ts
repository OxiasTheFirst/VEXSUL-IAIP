import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../common/prisma/prisma.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { QueryUserDto } from "./dto/query-user.dto";
import { UserListItemResponse } from "./dto/user-response.dto";
import { PasswordUtil } from "../auth/utils/password.util";

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryUserDto): Promise<{
    data: UserListItemResponse[];
    meta: { page: number; pageSize: number; total: number };
  }> {
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const skip = (page - 1) * pageSize;

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        return { data: [], meta: { page, pageSize, total: 0 } };
      }

      const where: Record<string, unknown> = {
        deletedAt: null,
      };

      if (query.status) {
        where.status = query.status;
      }

      const siteFilter = query.siteId || query.branch;
      if (siteFilter) {
        where.siteId = siteFilter;
      }

      if (query.roleId) {
        where.roleId = query.roleId;
      } else if (query.role) {
        where.role = { name: query.role };
      }

      if (query.search) {
        const term = query.search.trim();
        where.OR = [
          { firstName: { contains: term, mode: "insensitive" } },
          { lastName: { contains: term, mode: "insensitive" } },
          { email: { contains: term, mode: "insensitive" } },
          { employeeNumber: { contains: term, mode: "insensitive" } },
        ];
      }

      const [total, items] = await Promise.all([
        db.user.count({ where }),
        db.user.findMany({
          where,
          skip,
          take: pageSize,
          orderBy: { createdAt: "desc" },
          include: {
            role: true,
            site: {
              select: { id: true, name: true, code: true },
            },
          },
        }),
      ]);

      const formatted = items.map((item: any) => this.mapUser(item));
      return {
        data: formatted,
        meta: { page, pageSize, total },
      };
    } catch (error) {
      this.logger.error("Error retrieving user list", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to query users from database");
    }
  }

  async findById(id: string): Promise<UserListItemResponse> {
    if (!id || typeof id !== "string") {
      throw new BadRequestException("Invalid user ID");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        throw new NotFoundException(`User with ID '${id}' not found`);
      }

      const item = await db.user.findFirst({
        where: { id, deletedAt: null },
        include: {
          role: true,
          site: {
            select: { id: true, name: true, code: true },
          },
        },
      });

      if (!item) {
        throw new NotFoundException(`User with ID '${id}' not found`);
      }

      return this.mapUser(item);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(`Error retrieving user ${id}`, error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve user record");
    }
  }

  async create(dto: CreateUserDto, currentCompanyId?: string): Promise<UserListItemResponse> {
    if (!dto.email || !dto.firstName || !dto.lastName) {
      throw new BadRequestException("Email, first name, and last name are required");
    }

    const email = dto.email.trim().toLowerCase();
    const siteId = dto.siteId || dto.branch;
    const companyId = dto.companyId || currentCompanyId;

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        throw new InternalServerErrorException("Database client unavailable");
      }

      const existing = await db.user.findUnique({ where: { email } });
      if (existing) {
        throw new BadRequestException(`Email '${email}' is already registered`);
      }

      // Resolve role
      let roleId = dto.roleId;
      if (!roleId && dto.role && db.role) {
        const foundRole = await db.role.findFirst({ where: { name: dto.role } });
        if (foundRole) {
          roleId = foundRole.id;
        }
      }

      if (!roleId && db.role) {
        const defaultRole = await db.role.findFirst({ where: { name: "technician" } });
        roleId = defaultRole?.id;
      }

      // If no companyId provided, fall back to first company
      let targetCompanyId = companyId;
      if (!targetCompanyId && db.company) {
        const firstCompany = await db.company.findFirst();
        targetCompanyId = firstCompany?.id;
      }

      if (!targetCompanyId) {
        throw new BadRequestException("Company ID is required to register a user");
      }

      const generatedPassword = dto.password || "Vexsul123!";
      const passwordHash = PasswordUtil.hashPassword(generatedPassword);

      const created = await db.user.create({
        data: {
          email,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          companyId: targetCompanyId,
          siteId: siteId || undefined,
          roleId: roleId || "",
          employeeNumber: dto.employeeNumber,
          phone: dto.phone,
          jobTitle: dto.jobTitle,
          department: dto.department,
          passwordHash,
          status: "active",
        },
        include: {
          role: true,
          site: {
            select: { id: true, name: true, code: true },
          },
        },
      });

      return this.mapUser(created);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Error creating user", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to create user account");
    }
  }

  private mapUser(item: any): UserListItemResponse {
    return {
      id: item.id,
      email: item.email,
      firstName: item.firstName,
      lastName: item.lastName,
      name: `${item.firstName} ${item.lastName}`.trim(),
      employeeNumber: item.employeeNumber,
      phone: item.phone,
      jobTitle: item.jobTitle,
      department: item.department,
      avatarUrl: item.avatarUrl,
      status: item.status,
      companyId: item.companyId,
      siteId: item.siteId,
      roleId: item.roleId,
      role: {
        id: item.role?.id || "",
        name: item.role?.name || "viewer",
        description: item.role?.description || null,
        isSystem: item.role?.isSystem ?? false,
      },
      site: item.site,
      lastLogin: item.lastLogin,
      createdAt: item.createdAt,
    };
  }
}
