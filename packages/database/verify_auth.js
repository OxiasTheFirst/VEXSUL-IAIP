const http = require('http');

const emails = [
  { email: "test@vexsul.local", companyCode: "VX-1234-NG" },
  { email: "admin@vexsul-test.ng", companyCode: "VX-9999-NG" },
  { email: "operations.lead@apex-energy.ng", companyCode: "VX-2026-NG" },
  { email: "frontend.test@vexsul-verified.ng", companyCode: "VX-5555-NG" }
];

async function checkLogin(email, companyCode) {
  return new Promise((resolve) => {
    const postData = JSON.stringify({
      email,
      password: "password123",
      companyCode
    });

    const options = {
      hostname: 'localhost',
      port: 4000,
      path: '/api/v1/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, bodyKeys: Object.keys(parsed), body: body });
        } catch {
          resolve({ status: res.statusCode, bodyKeys: [], body: body });
        }
      });
    });

    req.on('error', (e) => resolve({ status: 'ERROR', message: e.message }));
    req.write(postData);
    req.end();
  });
}

async function main() {
  // wait a bit for server to boot
  await new Promise(r => setTimeout(r, 5000));
  
  for (const { email, companyCode } of emails) {
    const res = await checkLogin(email, companyCode);
    console.log(`Email: ${email}`);
    console.log(`Status: ${res.status}`);
    console.log(`HasToken: ${res.bodyKeys.includes('accessToken') || res.body.includes('accessToken')}`);
    console.log('---');
  }
}

main();
