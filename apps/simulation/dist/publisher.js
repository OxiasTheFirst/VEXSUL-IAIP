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
const mqtt = __importStar(require("mqtt"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dotenv = __importStar(require("dotenv"));
// Load the api .env for AWS credentials
dotenv.config({ path: path.resolve(__dirname, '../../api/.env') });
const AWS_IOT_ENDPOINT = process.env.AWS_IOT_ENDPOINT;
const AWS_IOT_KEY_PATH = process.env.AWS_IOT_KEY_PATH;
const AWS_IOT_CERT_PATH = process.env.AWS_IOT_CERT_PATH;
const AWS_IOT_CA_PATH = process.env.AWS_IOT_CA_PATH;
const AWS_IOT_CLIENT_ID = 'VEXSUL-DEV-1001-publisher';
async function run() {
    if (!AWS_IOT_ENDPOINT || !AWS_IOT_KEY_PATH || !AWS_IOT_CERT_PATH || !AWS_IOT_CA_PATH) {
        console.error("Missing AWS IoT credentials in environment.");
        process.exit(1);
    }
    const key = fs.readFileSync(AWS_IOT_KEY_PATH);
    const cert = fs.readFileSync(AWS_IOT_CERT_PATH);
    const ca = fs.readFileSync(AWS_IOT_CA_PATH);
    console.log(`Connecting to MQTT broker at ${AWS_IOT_ENDPOINT}...`);
    const client = mqtt.connect(`mqtts://${AWS_IOT_ENDPOINT}`, {
        key,
        cert,
        ca,
        clientId: AWS_IOT_CLIENT_ID,
    });
    client.on('connect', () => {
        console.log('✅ MQTT connected');
        // vexsul/{environment}/{companyCode}/{siteCode}/{deviceCode}/telemetry/{action}
        const topic = `vexsul/development/VX-1234-NG/SITEA/DEV-1001/telemetry/temperature`;
        const payload = {
            timestamp: new Date().toISOString(),
            measurementType: 'temperature',
            value: 85.5,
            unit: 'C'
        };
        client.publish(topic, JSON.stringify(payload), { qos: 1 }, (err) => {
            if (err) {
                console.error('Failed to publish', err);
            }
            else {
                console.log('✅ MQTT publish successful');
            }
            // Allow a brief moment for the publish to complete before disconnecting
            setTimeout(() => {
                client.end();
            }, 1000);
        });
    });
    client.on('error', (err) => {
        console.error('MQTT connection error:', err);
        client.end();
    });
}
run();
