import { Controller, Post, Body } from "@nestjs/common";
import { VerificationProducer } from "./verification.producer";

@Controller("health/queue-verification")
export class VerificationController {
  constructor(private readonly verificationProducer: VerificationProducer) {}

  @Post()
  async triggerVerification(@Body("message") message?: string) {
    return this.verificationProducer.enqueueVerificationJob({
      message: message ?? "Test job from API",
      timestamp: new Date().toISOString(),
    });
  }
}
