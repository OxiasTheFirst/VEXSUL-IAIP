import { Controller, Post, Body, HttpCode, HttpStatus, ForbiddenException } from "@nestjs/common";
import { IotService } from "./iot.service";
import { Public } from "../../modules/auth/decorators/public.decorator";

export class MockTelemetryDto {
  topic: string;
  payload: any;
}

@Controller("iot")
export class IotController {
  constructor(private readonly iotService: IotService) {}

  @Public() // Allow for local dev testing without JWT, but guarded by NODE_ENV
  @Post("mock-telemetry")
  @HttpCode(HttpStatus.ACCEPTED)
  async simulateTelemetry(@Body() dto: MockTelemetryDto) {
    if (process.env.NODE_ENV === "production") {
      throw new ForbiddenException("Mock telemetry is disabled in production");
    }

    await this.iotService.simulateMessage(dto.topic, dto.payload);
    
    return {
      status: "accepted",
      message: "Telemetry simulated and enqueued",
      topic: dto.topic,
    };
  }
}
