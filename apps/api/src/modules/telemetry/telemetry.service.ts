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

    const db = this.prisma.client as any;
    if (!db.equipment || !db.telemetry) {
      return { data: [], meta: { page, pageSize, total: 0 } };
    }

    // Verify equipment belongs to the company
    const equipment = await db.equipment.findFirst({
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
      db.telemetry.findMany({
        where,
        orderBy: { recordedAt: 'desc' },
        skip,
        take,
        include: {
          sensorReadings: true,
        }
      }),
      db.telemetry.count({ where }),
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

    const db = this.prisma.client as any;
    if (!db.device || !db.sensorReading) {
      return { data: [], meta: { page, pageSize, total: 0 } };
    }

    // Verify device belongs to the company
    const device = await db.device.findFirst({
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
      db.sensorReading.findMany({
        where,
        orderBy: { recordedAt: 'desc' },
        skip,
        take,
      }),
      db.sensorReading.count({ where }),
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
