export class MqttTelemetryDto {
  timestamp: string;
  measurementType: string;
  value: number;
  unit?: string;
}
