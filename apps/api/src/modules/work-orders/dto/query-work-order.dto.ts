import { IsEnum, IsOptional, IsString } from "class-validator";
import { PriorityLevel, WorkOrderStatus } from "@prisma/client";

export class QueryWorkOrderDto {
  @IsEnum(WorkOrderStatus)
  @IsOptional()
  status?: WorkOrderStatus;

  @IsEnum(PriorityLevel)
  @IsOptional()
  priority?: PriorityLevel;

  @IsString()
  @IsOptional()
  equipmentId?: string;
}
