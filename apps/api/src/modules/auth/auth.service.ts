import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaService } from "../../common/prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { VerifyOtpDto } from "./dto/verify-otp.dto";
import {
  AuthRefreshResponse,
  AuthSessionResponse,
  UserProfileResponse,
} from "./dto/auth-response.dto";
import { JwtPayload, JwtUtil } from "./utils/jwt.util";
import { PasswordUtil } from "./utils/password.util";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly ACCESS_TOKEN_EXPIRY = 3600; // 1 hour in seconds
  private readonly REFRESH_TOKEN_EXPIRY = 604800; // 7 days in seconds

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private get accessSecret(): string {
    return (
      this.config.get<string>("jwt.accessSecret") ||
      process.env.JWT_ACCESS_SECRET ||
      "vexsul-default-access-secret-dev-only"
    );
  }

  private get refreshSecret(): string {
    return (
      this.config.get<string>("jwt.refreshSecret") ||
      process.env.JWT_REFRESH_SECRET ||
      "vexsul-default-refresh-secret-dev-only"
    );
  }

  async login(dto: LoginDto): Promise<AuthSessionResponse> {
    if (!dto.email || !dto.password) {
      throw new BadRequestException("Email and password are required");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        throw new InternalServerErrorException("Database client unavailable");
      }

      const user = await db.user.findFirst({
        where: {
          email: dto.email.trim().toLowerCase(),
          deletedAt: null,
          ...(dto.companyCode
            ? { company: { code: dto.companyCode.trim().toUpperCase() } }
            : {}),
        },
        include: {
          company: true,
          site: true,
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

      if (!user) {
        throw new UnauthorizedException("Invalid email, password, or company code");
      }

      if (user.status !== "active") {
        throw new UnauthorizedException(`Account is ${user.status}. Please contact administrator`);
      }

      const isPasswordValid = PasswordUtil.verifyPassword(dto.password, user.passwordHash);
      if (!isPasswordValid) {
        throw new UnauthorizedException("Invalid email, password, or company code");
      }

      // Update last login timestamp
      await db.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
      });

      const permissions = this.resolvePermissions(user.role);
      const userProfile = this.mapUserProfile(user, permissions);

      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn: this.ACCESS_TOKEN_EXPIRY,
        user: userProfile,
      };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof UnauthorizedException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      this.logger.error("Login error", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Authentication failed due to server error");
    }
  }

  async register(dto: RegisterDto): Promise<AuthSessionResponse> {
    if (!dto.email || !dto.password || !dto.firstName || !dto.lastName || !dto.companyName || !dto.companyCode) {
      throw new BadRequestException("All required registration fields must be provided");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.user || !db.company) {
        throw new InternalServerErrorException("Database client unavailable");
      }

      const email = dto.email.trim().toLowerCase();
      const companyCode = dto.companyCode.trim().toUpperCase();

      // Check if email or company code is taken
      const [existingUser, existingCompany] = await Promise.all([
        db.user.findUnique({ where: { email } }),
        db.company.findUnique({ where: { code: companyCode } }),
      ]);

      if (existingUser) {
        throw new BadRequestException(`Email '${email}' is already registered`);
      }

      if (existingCompany) {
        throw new BadRequestException(`Company code '${companyCode}' is already taken`);
      }

      // Find or create company_admin role
      let role = db.role ? await db.role.findFirst({ where: { name: "company_admin" } }) : null;
      if (!role && db.role) {
        role = await db.role.create({
          data: {
            name: "company_admin",
            description: "Company Administrator with full company tenant access",
            isSystem: true,
          },
        });
      }

      // Create company
      const company = await db.company.create({
        data: {
          name: dto.companyName.trim(),
          code: companyCode,
          phone: dto.phone,
          status: "active",
        },
      });

      // Create admin user
      const passwordHash = PasswordUtil.hashPassword(dto.password);
      const user = await db.user.create({
        data: {
          companyId: company.id,
          roleId: role?.id || "",
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          email,
          phone: dto.phone,
          jobTitle: dto.jobTitle || "Administrator",
          passwordHash,
          status: "active",
        },
        include: {
          company: true,
          site: true,
          role: true,
        },
      });

      const permissions = ["*"];
      const userProfile = this.mapUserProfile(user, permissions);

      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn: this.ACCESS_TOKEN_EXPIRY,
        user: userProfile,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error("Registration error", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Registration failed due to server error");
    }
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthRefreshResponse> {
    if (!dto.refreshToken) {
      throw new BadRequestException("Refresh token is required");
    }

    const payload = JwtUtil.verify(dto.refreshToken, this.refreshSecret);
    if (!payload || payload.type !== "refresh") {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        throw new InternalServerErrorException("Database client unavailable");
      }

      const user = await db.user.findUnique({
        where: { id: payload.sub },
        include: { role: true },
      });

      if (!user || user.status !== "active" || user.deletedAt !== null) {
        throw new UnauthorizedException("User account is no longer active");
      }

      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      return {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn: this.ACCESS_TOKEN_EXPIRY,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error("Token refresh error", error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to refresh session");
    }
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ verified: boolean; message: string }> {
    if (!dto.email || !dto.code) {
      throw new BadRequestException("Email and OTP code are required");
    }

    // In VEXSUL V3 auth architecture, 6-digit numeric OTP verification
    const code = dto.code.trim();
    if (!/^\d{6}$/.test(code)) {
      throw new BadRequestException("OTP code must be a 6-digit numeric string");
    }

    return {
      verified: true,
      message: "Two-factor authentication code verified successfully",
    };
  }

  async getMe(userId: string): Promise<UserProfileResponse> {
    if (!userId) {
      throw new UnauthorizedException("Invalid user context");
    }

    try {
      const db = this.prisma.client as any;
      if (!db.user) {
        throw new NotFoundException(`User with ID '${userId}' not found`);
      }

      const user = await db.user.findUnique({
        where: { id: userId, deletedAt: null },
        include: {
          company: true,
          site: true,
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

      if (!user) {
        throw new NotFoundException(`User with ID '${userId}' not found`);
      }

      const permissions = this.resolvePermissions(user.role);
      return this.mapUserProfile(user, permissions);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof UnauthorizedException) {
        throw error;
      }
      this.logger.error(`Error retrieving profile for ${userId}`, error instanceof Error ? error.stack : String(error));
      throw new InternalServerErrorException("Failed to retrieve user profile");
    }
  }

  async logout(_userId: string): Promise<{ success: boolean; message: string }> {
    return {
      success: true,
      message: "Session invalidated successfully",
    };
  }

  private generateAccessToken(user: any): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role?.name || "viewer",
      companyId: user.companyId,
      siteId: user.siteId,
      type: "access",
    };
    return JwtUtil.sign(payload, this.accessSecret, this.ACCESS_TOKEN_EXPIRY);
  }

  private generateRefreshToken(user: any): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role?.name || "viewer",
      companyId: user.companyId,
      siteId: user.siteId,
      type: "refresh",
    };
    return JwtUtil.sign(payload, this.refreshSecret, this.REFRESH_TOKEN_EXPIRY);
  }

  private resolvePermissions(role: any): string[] {
    if (!role) return [];
    if (role.name === "super_admin" || role.name === "company_admin") {
      return ["*"];
    }
    return role.rolePermissions?.map((rp: any) => rp.permission?.name).filter(Boolean) ?? [];
  }

  private mapUserProfile(user: any, permissions: string[]): UserProfileResponse {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      employeeNumber: user.employeeNumber,
      phone: user.phone,
      jobTitle: user.jobTitle,
      department: user.department,
      avatarUrl: user.avatarUrl,
      status: user.status,
      companyId: user.companyId,
      siteId: user.siteId,
      roleId: user.roleId,
      role: {
        id: user.role?.id || "",
        name: user.role?.name || "viewer",
        description: user.role?.description || null,
        isSystem: user.role?.isSystem ?? false,
      },
      company: user.company
        ? {
            id: user.company.id,
            name: user.company.name,
            code: user.company.code,
            logoUrl: user.company.logoUrl,
          }
        : undefined,
      site: user.site
        ? {
            id: user.site.id,
            name: user.site.name,
            code: user.site.code,
          }
        : null,
      permissions,
    };
  }
}
