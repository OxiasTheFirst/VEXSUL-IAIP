import { IsNotEmpty, IsUUID } from "class-validator";

export class AssignWorkOrderDto {
  @IsUUID()
  @IsNotEmpty()
  assigneeId: string;
}
