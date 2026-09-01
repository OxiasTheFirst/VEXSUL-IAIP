import { IsOptional, IsString } from 'class-validator';

export class QueryTelemetryDto {
  @IsOptional()
  page?: string | number;

  @IsOptional()
  pageSize?: string | number;

  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;
}

export class QuerySensorsDto {
  @IsOptional()
  page?: string | number;

  @IsOptional()
  pageSize?: string | number;
}
