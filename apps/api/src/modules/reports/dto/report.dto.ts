import { IsString, IsOptional, IsEnum } from 'class-validator';

export enum ReportType {
  MAINTENANCE = 'maintenance',
  INSPECTION = 'inspection',
  EQUIPMENT = 'equipment',
  INVENTORY = 'inventory',
  ANALYTICS = 'analytics',
  COMPLIANCE = 'compliance',
}

export class CreateReportDto {
  @IsString()
  reportName: string;

  @IsEnum(ReportType)
  reportType: ReportType;

  @IsString()
  format: string; // e.g., 'PDF', 'CSV'

  @IsOptional()
  @IsString()
  description?: string;
}

export class QueryReportsDto {
  @IsOptional()
  @IsEnum(ReportType)
  type?: ReportType;
}
