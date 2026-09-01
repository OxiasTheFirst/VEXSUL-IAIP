import * as mqtt from 'mqtt';
import * as fs from 'fs';

export interface SimulatorConfig {
  endpoint: string;
  keyPath: string;
  certPath: string;
  caPath: string;
}

export class Simulator {
  private client: mqtt.MqttClient | null = null;
  private timer: NodeJS.Timeout | null = null;
  
  // Mock identities for testing
  private mockDevices = [
    { company: 'COMP001', site: 'SITEA', device: 'DEV-1001' },
    { company: 'COMP001', site: 'SITEA', device: 'DEV-1002' },
    { company: 'COMP002', site: 'SITEB', device: 'DEV-2001' }
  ];

  constructor(private readonly config: SimulatorConfig) {}

  async start() {
    try {
      if (this.config.endpoint === 'localhost' || !fs.existsSync(this.config.keyPath)) {
        console.warn('⚠️  Simulator running in DRY RUN mode (no certs or default endpoint). Telemetry will only be logged to console.');
        this.startSimulationLoop(true);
        return;
      }

      const key = fs.readFileSync(this.config.keyPath);
      const cert = fs.readFileSync(this.config.certPath);
      const ca = fs.readFileSync(this.config.caPath);

      console.log(`Connecting to MQTT broker at ${this.config.endpoint}...`);
      
      this.client = mqtt.connect(`mqtts://${this.config.endpoint}`, {
        key,
        cert,
        ca,
        clientId: `vexsul-simulator-${Date.now()}`,
      });

      this.client.on('connect', () => {
        console.log('✅ Connected to AWS IoT Core');
        this.startSimulationLoop();
      });

      this.client.on('error', (err) => {
        console.error('MQTT connection error:', err);
      });
    } catch (error) {
      console.error('Failed to start simulator:', error);
    }
  }

  private startSimulationLoop(dryRun = false) {
    console.log('Starting telemetry generation loop (5s interval)...');
    
    this.timer = setInterval(() => {
      for (const device of this.mockDevices) {
        this.publishTelemetry(device, dryRun);
      }
    }, 5000);
  }

  private publishTelemetry(device: any, dryRun: boolean) {
    const topic = `vexsul/dev/${device.company}/${device.site}/${device.device}/telemetry/temperature`;
    
    // Generate mock temperature between 60 and 95
    const temp = Math.floor(Math.random() * (95 - 60 + 1) + 60);
    
    const payload = {
      measurementType: 'temperature',
      value: temp,
      unit: 'C',
      timestamp: new Date().toISOString()
    };

    if (dryRun) {
      console.log(`[DRY RUN] Published to ${topic}:`, payload);
      return;
    }

    if (this.client?.connected) {
      this.client.publish(topic, JSON.stringify(payload), { qos: 1 }, (err) => {
        if (err) {
          console.error(`Failed to publish to ${topic}:`, err);
        } else {
          console.log(`Published telemetry to ${topic}: ${temp}C`);
        }
      });
    }
  }

  async stop() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    if (this.client) {
      this.client.end();
    }
  }
}
