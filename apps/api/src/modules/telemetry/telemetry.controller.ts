import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { QueryTelemetryDto, QuerySensorsDto } from './dto/telemetry.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permissions.guard';
import { RequirePermissions } from '../auth/decorators/require-permissions.decorator';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

/**
 * Telemetry Controller — handles /api/v1/telemetry
 * Reference: docs/architecture/API_SPECIFICATION_V3.md ("Telemetry")
 */
@Controller('telemetry')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Get(':equipmentId/history')
  @RequirePermissions('telemetry.read')
  async getHistory(
    @Param('equipmentId') equipmentId: string,
    @Query() query: QueryTelemetryDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    // Super admins bypass the strict tenant check via the service if we adapt it,
    // but for safety, we'll enforce the current user's companyId for standard users.
    const companyId = user.companyId;
    return this.telemetryService.getTelemetryHistory(companyId, equipmentId, query);
  }

  @Get(':deviceId/sensors')
  @RequirePermissions('telemetry.read')
  async getSensors(
    @Param('deviceId') deviceId: string,
    @Query() query: QuerySensorsDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const companyId = user.companyId;
    return this.telemetryService.getSensorReadings(companyId, deviceId, query);
  }
}
