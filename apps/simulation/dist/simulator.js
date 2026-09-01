"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Simulator = void 0;
const mqtt = __importStar(require("mqtt"));
const fs = __importStar(require("fs"));
class Simulator {
    config;
    client = null;
    timer = null;
    // Mock identities for testing
    mockDevices = [
        { company: 'COMP001', site: 'SITEA', device: 'DEV-1001' },
        { company: 'COMP001', site: 'SITEA', device: 'DEV-1002' },
        { company: 'COMP002', site: 'SITEB', device: 'DEV-2001' }
    ];
    constructor(config) {
        this.config = config;
    }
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
        }
        catch (error) {
            console.error('Failed to start simulator:', error);
        }
    }
    startSimulationLoop(dryRun = false) {
        console.log('Starting telemetry generation loop (5s interval)...');
        this.timer = setInterval(() => {
            for (const device of this.mockDevices) {
                this.publishTelemetry(device, dryRun);
            }
        }, 5000);
    }
    publishTelemetry(device, dryRun) {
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
                }
                else {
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
exports.Simulator = Simulator;
