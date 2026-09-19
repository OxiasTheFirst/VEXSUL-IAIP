const http = require('http');

const API_URL = 'http://localhost:4000/api/v1';

async function request(method, path, body = null, token = null, companyId = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };
  if (token) options.headers['Authorization'] = `Bearer ${token}`;
  if (companyId) options.headers['X-Vexsul-Company'] = companyId;
  
  if (body) options.body = JSON.stringify(body);
  
  const res = await fetch(`${API_URL}${path}`, options);
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function run() {
  const pwd = 'password123';
  const loginA = await request('POST', '/auth/login', { email: 'test@vexsul.local', password: pwd });
  const tokenA = loginA.data?.data?.accessToken;
  const companyA = loginA.data?.data?.user?.companyId;

  if (tokenA) {
    console.log("--- Endpoints Check for test@vexsul.local ---");
    const endpoints = [
      '/equipment',
      '/devices',
      '/notifications',
      '/reports',
      '/maintenance/plans',
      '/work-orders'
    ];
    for (const ep of endpoints) {
      const res = await request('GET', ep, null, tokenA, companyA);
      console.log(`GET ${ep}: ${res.status}`);
    }
  }
}

run();
