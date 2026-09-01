import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { QueryTelemetryDto, QuerySensorsDto } from './dto/telemetry.dto';

@Injectable()
export class TelemetryService {
  private readonly logger = new Logger(TelemetryService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getTelemetryHistory(
    companyId: string,
    equipmentId: string,
    query: QueryTelemetryDto,
  ) {
    const page = query.page ? Number(query.page) : 1;
    const pageSize = query.pageSize ? Number(query.pageSize) : 25;
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    // Verify equipment belongs to the company
    const equipment = await this.prisma.client.equipment.findFirst({
      where: { id: equipmentId, companyId },
    });

    if (!equipment) {
      throw new NotFoundException(`Equipment with ID ${equipmentId} not found in this company`);
    }

    const where = {
      equipmentId,
      ...(query.startDate && query.endDate
        ? {
            recordedAt: {
              gte: new Date(query.startDate),
              lte: new Date(query.endDate),
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.client.telemetry.findMany({
        where,
        orderBy: { recordedAt: 'desc' },
        skip,
        take,
        include: {
          sensorReadings: true,
        }
      }),
      this.prisma.client.telemetry.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        page,
        pageSize,
        total,
      },
    };
  }

  async getSensorReadings(
    companyId: string,
    deviceId: string,
    query: QuerySensorsDto,
  ) {
    const page = query.page ? Number(query.page) : 1;
    const pageSize = query.pageSize ? Number(query.pageSize) : 25;
    const skip = (page - 1) * pageSize;
    const take = pageSize;

    // Verify device belongs to the company
    const device = await this.prisma.client.device.findFirst({
      where: { id: deviceId, companyId },
    });

    if (!device) {
      throw new NotFoundException(`Device with ID ${deviceId} not found in this company`);
    }

    const where = {
      telemetry: {
        deviceId,
      },
    };

    const [items, total] = await Promise.all([
      this.prisma.client.sensorReading.findMany({
        where,
        orderBy: { recordedAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.client.sensorReading.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        page,
        pageSize,
        total,
      },
    };
  }
}
