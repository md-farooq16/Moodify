const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {}

const http = require('http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = require('../src/app');
const connectToDB = require('../src/config/database');
const userModel = require('../src/models/user.model');
const songModel = require('../src/models/song.model');


let server;
let port;
let cookie = '';
const testUser = {
  username: `testuser_${Date.now()}`,
  email: `test_${Date.now()}@example.com`,
  password: 'Password123!'
};

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const reqHeaders = {
      ...headers,
      ...(data ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) } : {})
    };
    if (cookie) {
      reqHeaders['Cookie'] = cookie;
    }

    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: port,
        path: path,
        method: method,
        headers: reqHeaders
      },
      (res) => {
        let resBody = '';
        if (res.headers['set-cookie']) {
          const rawCookies = res.headers['set-cookie'];
          const tokenCookie = rawCookies.find(c => c.startsWith('token='));
          if (tokenCookie) {
            cookie = tokenCookie.split(';')[0];
          }
        }
        res.on('data', (chunk) => { resBody += chunk; });
        res.on('end', () => {
          let parsed;
          try {
            parsed = JSON.parse(resBody);
          } catch {
            parsed = resBody;
          }
          resolve({ status: res.statusCode, headers: res.headers, body: parsed });
        });
      }
    );

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 MOODIFY FULL-STACK BACKEND & INTEGRATION TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let total = 0;

  const assert = (condition, title, details = '') => {
    total++;
    if (condition) {
      console.log(`  ✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${title} - ${details}`);
    }
  };

  try {
    // Step 0: Connect DB and start test server
    console.log('📡 Connecting to MongoDB Atlas...');
    await connectToDB();
    console.log('✅ Connected to MongoDB Atlas\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        port = server.address().port;
        console.log(`🚀 Test server listening on http://127.0.0.1:${port}\n`);
        resolve();
      });
    });

    // Test 1: Health Check
    console.log('▶ Testing System Health Endpoint...');
    const healthRes = await request('GET', '/api/health');
    assert(healthRes.status === 200 && healthRes.body.status === 'ok', 'GET /api/health returns 200 OK');

    // Test 2: User Registration
    console.log('\n▶ Testing Authentication System (Register)...');
    const regRes = await request('POST', '/api/auth/register', testUser);
    assert(regRes.status === 201 && regRes.body.user && regRes.body.user.email === testUser.email, 'POST /api/auth/register creates user and returns 201');
    assert(!!cookie, 'Registration sets session token cookie');

    // Test 3: Duplicate Registration prevention
    console.log('\n▶ Testing Duplicate Registration Prevention...');
    const dupRes = await request('POST', '/api/auth/register', testUser);
    assert(dupRes.status === 400, 'POST /api/auth/register rejects duplicate user with 400');

    // Test 4: Login with valid credentials
    console.log('\n▶ Testing User Login...');
    cookie = ''; // reset cookie
    const loginRes = await request('POST', '/api/auth/login', { email: testUser.email, password: testUser.password });
    assert(loginRes.status === 200 && loginRes.body.user, 'POST /api/auth/login authenticates with 200 OK');
    assert(!!cookie, 'Login sets secure authentication cookie');

    // Test 5: Login with wrong password
    console.log('\n▶ Testing Invalid Password Rejection...');
    const badLoginRes = await request('POST', '/api/auth/login', { email: testUser.email, password: 'WrongPassword!' });
    assert(badLoginRes.status === 400, 'POST /api/auth/login rejects invalid password with 400');

    // Test 6: Verify User Session (getMe)
    console.log('\n▶ Testing Authenticated Session Route (/get-me)...');
    const meRes = await request('GET', '/api/auth/get-me');
    assert(meRes.status === 200 && meRes.body.user.email === testUser.email, 'GET /api/auth/get-me resolves user data from session cookie');

    // Test 7: Get Songs by Mood
    console.log('\n▶ Testing Song Mood Retrieval...');
    const moodRes = await request('GET', '/api/songs/mood?mood=Happy');
    assert(moodRes.status === 200 && Array.isArray(moodRes.body.songs), `GET /api/songs/mood returns songs list (${moodRes.body.songs?.length || 0} tracks found)`);

    // Test 8: Get All Songs
    console.log('\n▶ Testing Catalog Endpoint (/api/songs/all)...');
    const allSongsRes = await request('GET', '/api/songs/all');
    assert(allSongsRes.status === 200 && Array.isArray(allSongsRes.body.songs), `GET /api/songs/all returns all songs (${allSongsRes.body.songs?.length || 0} catalog tracks)`);

    // Test 9: User Logout & Blacklisting
    console.log('\n▶ Testing User Logout...');
    const logoutRes = await request('GET', '/api/auth/logout');
    assert(logoutRes.status === 200, 'GET /api/auth/logout returns 200');

    const meAfterLogout = await request('GET', '/api/auth/get-me');
    assert(meAfterLogout.status === 401, 'GET /api/auth/get-me after logout returns 401 Unauthorized');

    // Test 10: Clean up
    console.log('\n▶ Cleaning up test artifacts from database...');
    await userModel.deleteOne({ email: testUser.email });
    console.log('✅ Test user cleaned up');

    console.log('\n====================================================');
    console.log(`📊 TEST RESULTS: ${passed}/${total} PASSED`);
    console.log('====================================================\n');

    if (passed === total) {
      console.log('🎉 ALL FULL-STACK BACKEND TESTS PASSED SUCCESSFULLY!\n');
    } else {
      console.error('⚠️ SOME TESTS FAILED!\n');
      process.exit(1);
    }
  } catch (err) {
    console.error('❌ Test suite fatal error:', err);
    process.exit(1);
  } finally {
    if (server) server.close();
    await mongoose.disconnect();
    process.exit(passed === total ? 0 : 1);
  }
}

runTests();
