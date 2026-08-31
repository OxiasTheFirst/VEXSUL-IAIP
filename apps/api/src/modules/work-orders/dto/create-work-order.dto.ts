import {
  IsEnum,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from "class-validator";
import { PriorityLevel } from "@prisma/client";

export class CreateWorkOrderDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsUUID()
  @IsNotEmpty()
  equipmentId: string;

  @IsUUID()
  @IsOptional()
  assigneeId?: string;

  @IsEnum(PriorityLevel)
  @IsNotEmpty()
  priority: PriorityLevel;

  @IsISO8601()
  @IsOptional()
  scheduledDate?: string;
}
