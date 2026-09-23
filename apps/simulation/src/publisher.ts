import * as mqtt from 'mqtt';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load the api .env for AWS credentials
dotenv.config({ path: path.resolve(__dirname, '../../api/.env') });

const AWS_IOT_ENDPOINT = process.env.AWS_IOT_ENDPOINT;
const AWS_IOT_KEY_PATH = path.resolve(__dirname, '../certs/device/private.pem.key');
const AWS_IOT_CERT_PATH = path.resolve(__dirname, '../certs/device/device.pem.crt');
const AWS_IOT_CA_PATH = path.resolve(__dirname, '../certs/device/Amazon-root-CA-1.pem');
const AWS_IOT_CLIENT_ID = 'VEXSUL-DEV-1001';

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
      } else {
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
