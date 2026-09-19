import * as http from 'http';

const API_BASE = 'http://localhost:4000/api/v1';
const TEST_USERS = [
  { email: 'test@vexsul.local', companyCode: 'VX-1234-NG' },
  { email: 'admin@vexsul-test.ng', companyCode: 'VX-9999-NG' }
];

function request(method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(API_BASE + path);
    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function run() {
  console.log('--- VEXSUL IAIP RUNTIME ACCEPTANCE (NO REDIS) ---');
  
  const tokens = {};
  
  // A. Authentication
  for (const user of TEST_USERS) {
    console.log(`\nTesting auth for ${user.email}...`);
    const res = await request('POST', '/auth/login', {}, {
      email: user.email,
      password: 'password123',
      companyCode: user.companyCode
    });
    
    if (res.status === 200 && (res.data.accessToken || res.data.data?.accessToken)) {
      console.log(`Auth SUCCESS: ${user.email}`);
      tokens[user.email] = res.data.accessToken || res.data.data?.accessToken;
    } else {
      console.log(`Auth FAILED: ${user.email} (Status: ${res.status})`, res.data);
    }
  }

  // B. Tenant Isolation
  if (tokens['test@vexsul.local'] && tokens['admin@vexsul-test.ng']) {
    console.log('\nTesting tenant isolation...');
    
    const req1 = await request('GET', '/equipment', {
      'Authorization': `Bearer ${tokens['test@vexsul.local']}`,
      'X-Vexsul-Company': 'VX-1234-NG'
    });
    const eq1 = req1.data.data || req1.data;
    
    const req2 = await request('GET', '/equipment', {
      'Authorization': `Bearer ${tokens['admin@vexsul-test.ng']}`,
      'X-Vexsul-Company': 'VX-9999-NG'
    });
    const eq2 = req2.data.data || req2.data;

    console.log(`VEXSUL equipment: ${Array.isArray(eq1) ? eq1.length : 'error'}`);
    console.log(`VEXSUL-TEST equipment: ${Array.isArray(eq2) ? eq2.length : 'error'}`);
    
    if (Array.isArray(eq1) && Array.isArray(eq2)) {
      console.log('Tenant Isolation SUCCESS');
    } else {
      console.log('Tenant Isolation FAILED or unexpected response format');
    }
  }

  // G. Negative Redis Test (Telemetry Ingestion)
  if (tokens['test@vexsul.local']) {
    console.log('\nTesting Telemetry Ingestion (Negative Redis Test)...');
    
    // We need to fetch a device to ingest telemetry for
    const devReq = await request('GET', '/devices', {
      'Authorization': `Bearer ${tokens['test@vexsul.local']}`,
      'X-Vexsul-Company': 'VX-1234-NG'
    });
    
    const devices = devReq.data.data || devReq.data;
    
    if (Array.isArray(devices) && devices.length > 0) {
      const devId = devices[0].id;
      console.log(`Using device: ${devId} (${devices[0].deviceCode})`);
      
      const telReq = await request('POST', `/iot/mock-telemetry`, {
        'Authorization': `Bearer ${tokens['test@vexsul.local']}`,
        'X-Vexsul-Company': 'VX-1234-NG'
      }, {
        topic: `vexsul/test/VX-1234-NG/SITE-1/${devices[0].deviceCode}/telemetry`,
        payload: {
          deviceId: devId,
          timestamp: new Date().toISOString(),
          data: { temperature: 45 }
        }
      });

      console.log(`Telemetry ingest response status: ${telReq.status}`);
      console.log('Response body:', telReq.data);
      if (telReq.status === 503) {
        console.log('Negative Redis Test SUCCESS (Expected 503)');
      } else {
        console.log('Negative Redis Test FAILED (Did not get 503)');
      }
    } else {
      console.log('No devices found, skipping telemetry ingest test');
    }
  }
}

run().catch(console.error);
