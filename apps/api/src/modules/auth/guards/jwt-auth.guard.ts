import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";
import { JwtUtil } from "../utils/jwt.util";
import { PrismaService } from "../../../common/prisma/prisma.service";
import { AuthenticatedUser } from "../decorators/current-user.decorator";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || typeof authHeader !== "string") {
      throw new UnauthorizedException("Authorization header is missing");
    }

    const [scheme, token] = authHeader.split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token) {
      throw new UnauthorizedException("Invalid authorization scheme. Bearer token expected");
    }

    const secret =
      this.config.get<string>("jwt.accessSecret") ||
      process.env.JWT_ACCESS_SECRET ||
      "vexsul-default-access-secret-dev-only";

    const payload = JwtUtil.verify(token, secret);
    if (!payload || payload.type !== "access") {
      throw new UnauthorizedException("Invalid or expired access token");
    }

    try {
      const db = this.prisma.client as any;
      if (db.user) {
        const user = await db.user.findUnique({
          where: { id: payload.sub },
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        });

        if (!user || user.status !== "active" || user.deletedAt !== null) {
          throw new UnauthorizedException("User account is inactive, suspended, or does not exist");
        }

        const permissions =
          user.role?.name === "super_admin" || user.role?.name === "company_admin"
            ? ["*"]
            : (user.role?.rolePermissions?.map((rp: any) => rp.permission?.name).filter(Boolean) ?? []);

        const authUser: AuthenticatedUser = {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          companyId: user.companyId,
          siteId: user.siteId,
          roleId: user.roleId,
          role: user.role.name,
          permissions,
        };

        request.user = authUser;
        return true;
      }
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
    }

    // Fallback if database is unavailable
    request.user = {
      id: payload.sub,
      email: payload.email,
      firstName: "",
      lastName: "",
      companyId: payload.companyId,
      siteId: payload.siteId,
      roleId: "",
      role: payload.role,
      permissions: payload.role === "super_admin" || payload.role === "company_admin" ? ["*"] : [],
    } as AuthenticatedUser;

    return true;
  }
}
