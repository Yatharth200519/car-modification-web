/**
 * End-to-End API Smoke Test & Security Verification Script
 */

const API_BASE = 'http://localhost:5000/api';

async function runSmokeTests() {
  console.log('🧪 Starting 3D Indian Car Studio API Smoke Tests...\n');
  let passed = 0;
  let failed = 0;

  function assert(condition, testName, detail = '') {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName} ${detail ? `(${detail})` : ''}`);
      failed++;
    }
  }

  try {
    // 1. Health Check & Helmet Security Headers
    console.log('[Test Suite 1: Health & Security Headers]');
    const healthRes = await fetch(`${API_BASE}/health`);
    assert(healthRes.status === 200, 'GET /api/health returns 200 OK');

    const headers = healthRes.headers;
    assert(headers.get('x-content-type-options') === 'nosniff', 'Security header: X-Content-Type-Options: nosniff present');
    assert(headers.get('x-frame-options') === 'DENY', 'Security header: X-Frame-Options: DENY present (anti-clickjacking)');
    assert(headers.get('content-security-policy') !== null, 'Security header: Content-Security-Policy present');

    // 2. Cars Catalog Endpoint
    console.log('\n[Test Suite 2: Indian Cars Catalog & Mod Pricing]');
    const carsRes = await fetch(`${API_BASE}/cars`);
    const carsData = await carsRes.json();
    assert(carsRes.status === 200, 'GET /api/cars returns 200 OK');
    assert(carsData.cars && carsData.cars.length === 4, 'Contains all 4 Indian car profiles (Thar, Nexon, Swift, Verna)');
    assert(carsData.cars.some(c => c.id === 'thar-4x4'), 'Mahindra Thar 4x4 profile verified');
    assert(carsData.cars.some(c => c.id === 'tata-nexon'), 'Tata Nexon profile verified');
    assert(carsData.cars.some(c => c.id === 'swift-sport'), 'Maruti Suzuki Swift profile verified');
    assert(carsData.cars.some(c => c.id === 'verna-turbo'), 'Hyundai Verna Turbo profile verified');

    // 3. Translations Endpoint
    console.log('\n[Test Suite 3: Indian Languages Localization]');
    const langRes = await fetch(`${API_BASE}/translations/languages`);
    const langData = await langRes.json();
    assert(langRes.status === 200, 'GET /api/translations/languages returns 200 OK');
    assert(langData.languages.length === 23, 'Contains all 22 Indian Scheduled Languages + English');
    assert(langData.languages.some(l => l.code === 'hi' && l.script === 'Devanagari'), 'Hindi Devanagari verified');
    assert(langData.languages.some(l => l.code === 'ur' && l.rtl === true), 'Urdu RTL configuration verified');
    assert(langData.languages.some(l => l.code === 'ta' && l.script === 'Tamil'), 'Tamil script verified');

    // 4. Input Validation & Weak Payload Rejection
    console.log('\n[Test Suite 4: Input Validation & Hardening]');
    const weakRegRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'invalid-email', password: '123', name: '' })
    });
    const weakRegData = await weakRegRes.json();
    assert(weakRegRes.status === 400, 'Rejects invalid registration payload with 400 Bad Request');
    assert(weakRegData.errors && weakRegData.errors.length > 0, 'Returns structured field validation error messages');

    // 5. Authentication Flow (Register -> Login -> HttpOnly Cookie -> Me)
    console.log('\n[Test Suite 5: Complete Authentication Flow]');
    const testEmail = `tuner_${Date.now()}@garage3d.in`;
    const testPassword = 'StrongPassword@2026';

    const regRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Arjun Verma',
        email: testEmail,
        password: testPassword,
        preferredLanguage: 'hi'
      })
    });
    const regData = await regRes.json();
    assert(regRes.status === 201, 'POST /api/auth/register creates user account with 201 Created');
    assert(regData.user && regData.user.email === testEmail, 'User profile returned with sanitized fields');
    assert(!regData.user.password, 'Password hash is NEVER exposed in API response');

    // Extract cookie from Set-Cookie header
    const rawCookie = regRes.headers.get('set-cookie');
    assert(rawCookie && rawCookie.includes('HttpOnly'), 'Set-Cookie contains HttpOnly flag (anti-XSS token protection)');

    // Login Test
    const loginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const loginData = await loginRes.json();
    assert(loginRes.status === 200, 'POST /api/auth/login authenticates valid credentials with 200 OK');

    // Me endpoint (Protected with Cookie or Bearer)
    const token = loginData.token;
    const meRes = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const meData = await meRes.json();
    assert(meRes.status === 200, 'GET /api/auth/me returns authenticated tuner profile');
    assert(meData.user.name === 'Arjun Verma', 'Profile identity matches registered tuner');

    // 6. Build Creation, RTO Assessment & Share Code
    console.log('\n[Test Suite 6: Custom 3D Build, RTO Compliance & Share Code]');
    const buildRes = await fetch(`${API_BASE}/builds`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        carId: 'thar-4x4',
        carName: 'Mahindra Thar 4x4',
        name: 'Desert Storm Off-Roader',
        configuration: {
          paintColor: '#C2A374',
          paintFinish: 'matte',
          suspension: 'offroad-lift',
          wheelSizeInch: 17,
          wheelStyle: 'beadlock',
          windowTintVlt: 70,
          bullbar: false,
          exhaust: 'valvetronic'
        }
      })
    });
    const buildData = await buildRes.json();
    assert(buildRes.status === 201, 'POST /api/builds saves custom build with 201 Created');
    assert(buildData.build && buildData.build.shareCode.startsWith('THAR-'), 'Generates unique share code e.g. THAR-XXXX');
    assert(buildData.build.rtoAssessment !== undefined, 'RTO compliance assessment computed and attached');
    assert(buildData.build.terrainAssessment.effectiveClearanceMm >= 226, 'Indian terrain fitment advisor calculated ground clearance delta');

    const shareCode = buildData.build.shareCode;

    // Public Share Code Lookup
    const shareRes = await fetch(`${API_BASE}/builds/${shareCode}`);
    const shareData = await shareRes.json();
    assert(shareRes.status === 200, `GET /api/builds/${shareCode} publicly retrieves saved build`);
    assert(shareData.build.name === 'Desert Storm Off-Roader', 'Retrieved build parameters match saved spec');

    // 7. PDF / Printable Estimate Summary
    console.log('\n[Test Suite 7: Printable Invoice & PDF Estimate Summary]');
    const estRes = await fetch(`${API_BASE}/estimate/pdf-summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        carId: 'thar-4x4',
        carName: 'Mahindra Thar 4x4',
        customerName: 'Arjun Verma',
        configuration: buildData.build.configuration
      })
    });
    const estData = await estRes.json();
    assert(estRes.status === 200, 'POST /api/estimate/pdf-summary returns 200 OK');
    assert(estData.summary.financialSummary.gst18Percent !== undefined, 'Automotive aftermarket 18% GST itemized');
    assert(estData.summary.financialSummary.emiOptions['24_Months'] !== undefined, '24-Month EMI financing calculation generated');

    console.log(`\n=======================================================`);
    console.log(`🏁 Smoke Tests Completed: ${passed} PASSED, ${failed} FAILED`);
    console.log(`=======================================================`);

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  }
}

runSmokeTests();
