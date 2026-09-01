import { Simulator } from './simulator';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const AWS_IOT_ENDPOINT = process.env.AWS_IOT_ENDPOINT || 'localhost';
const AWS_IOT_KEY_PATH = process.env.AWS_IOT_KEY_PATH || './certs/private.pem.key';
const AWS_IOT_CERT_PATH = process.env.AWS_IOT_CERT_PATH || './certs/certificate.pem.crt';
const AWS_IOT_CA_PATH = process.env.AWS_IOT_CA_PATH || './certs/AmazonRootCA1.pem';

async function bootstrap() {
  console.log('Starting VEXSUL Simulation Service...');

  const simulator = new Simulator({
    endpoint: AWS_IOT_ENDPOINT,
    keyPath: AWS_IOT_KEY_PATH,
    certPath: AWS_IOT_CERT_PATH,
    caPath: AWS_IOT_CA_PATH,
  });

  await simulator.start();

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('Shutting down simulation service...');
    await simulator.stop();
    process.exit(0);
  });
}

bootstrap().catch(console.error);
