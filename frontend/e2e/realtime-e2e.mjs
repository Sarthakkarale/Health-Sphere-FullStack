import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173';
const CHROME_PATH = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EVIDENCE_DIR = process.env.E2E_EVIDENCE_DIR
  || 'C:\\Users\\sarth\\.gemini\\antigravity\\brain\\a63bc663-6c1f-4a1e-b8b3-f73e8458aa29\\e2e-evidence';

fs.mkdirSync(EVIDENCE_DIR, { recursive: true });

async function screenshot(page, filename) {
  await page.screenshot({ path: path.join(EVIDENCE_DIR, filename), fullPage: false });
}

async function loginViaUi(page, email, password) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => !url.pathname.endsWith('/login'), { timeout: 15000 });
}

function futureDateString(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split('T')[0];
}

async function run() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const consoleErrors = [];
  const pageErrors = [];
  const attachErrorListeners = (label, page) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('401') && !text.includes('409')) {
          consoleErrors.push(`[${label}] console.error: ${text}`);
        }
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`[${label}] pageerror: ${err.message}`);
    });
  };

  const results = [];
  const recordPass = (name, detail = '') => {
    results.push({ name, status: 'PASS', detail });
    console.log(`PASS: ${name}${detail ? ' — ' + detail : ''}`);
  };

  // Independent browser contexts (separate localStorage, cookies, JWT, WebSocket sessions)
  const patientCtx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  const hospitalCtx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  const doctorCtx = await browser.newContext({ viewport: { width: 1366, height: 860 } });
  const adminCtx = await browser.newContext({ viewport: { width: 1366, height: 860 } });

  const patientPage = await patientCtx.newPage();
  const hospitalPage = await hospitalCtx.newPage();
  const doctorPage = await doctorCtx.newPage();
  const adminPage = await adminCtx.newPage();

  attachErrorListeners('Patient', patientPage);
  attachErrorListeners('Hospital', hospitalPage);
  attachErrorListeners('Doctor', doctorPage);
  attachErrorListeners('Admin', adminPage);

  try {
    // 1. Default route & Role-Based Route Protection
    await patientPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    assert.ok(patientPage.url().endsWith('/login'), `Expected / to redirect to /login, got ${patientPage.url()}`);
    await patientPage.goto(`${BASE_URL}/hospitals/compare`, { waitUntil: 'networkidle' });
    assert.ok(patientPage.url().endsWith('/login'), 'Unauthenticated user must redirect to /login');

    await loginViaUi(doctorPage, 'aarav.deshmukh@healthsphere.in', 'password123');
    assert.ok(doctorPage.url().includes('/doctor/dashboard'));
    const doctorSidebarText = await doctorPage.locator('.hs-sidebar').innerText();
    assert.ok(!doctorSidebarText.includes('Compare Hospitals'), 'Doctor sidebar must not display Compare Hospitals');
    await doctorPage.goto(`${BASE_URL}/hospitals/compare`, { waitUntil: 'networkidle' });
    assert.ok(doctorPage.url().includes('/doctor/dashboard'), 'Doctor direct access to /hospitals/compare must redirect');
    recordPass('1. Default /login redirect & role isolation');

    // 2. Log in Patient (Browser A) & Hospital (Browser B) in parallel
    await loginViaUi(patientPage, 'patient01@healthsphere.in', 'password123');
    await loginViaUi(hospitalPage, 'sahyadri@healthsphere.in', 'password123');
    assert.ok(patientPage.url().includes('/patient/dashboard'));
    assert.ok(hospitalPage.url().includes('/hospital/dashboard'));

    // Verify HospitalDashboard renders cleanly without ReferenceError
    await hospitalPage.waitForSelector('text=Hospital Operations Command', { timeout: 10000 });
    await screenshot(hospitalPage, '01-hospital-dashboard.png');
    recordPass('2. Hospital dashboard render & auth sessions');

    // 3. Real-Time Medical Tourism Scenario A:
    // Patient submits request -> Browser B (Hospital) sees it WITHOUT refresh -> Hospital accepts (HOSPITAL_ACCEPTED) -> Browser A sees HOSPITAL_ACCEPTED WITHOUT refresh -> Doctor accepts (ACCEPTED) -> Browser A & B see ACCEPTED WITHOUT refresh
    await patientPage.goto(`${BASE_URL}/medical-tourism`, { waitUntil: 'networkidle' });
    await hospitalPage.goto(`${BASE_URL}/medical-tourism`, { waitUntil: 'networkidle' });
    await hospitalPage.waitForSelector('text=Hospital Medical Tourism Command', { timeout: 10000 });

    const treatmentA = `E2E Cardiac Valve Inquiry ${Date.now()}`;
    await patientPage.getByRole('button', { name: /Submit Request/i }).click();

    // Select Hospital = Sahyadri & Doctor = Dr. Aarav Deshmukh
    const selects = patientPage.locator('form select');
    const hospOption = await selects.nth(0).locator('option', { hasText: 'Sahyadri' }).first().getAttribute('value');
    await selects.nth(0).selectOption(hospOption);
    await selects.nth(1).waitFor({ state: 'visible' });
    const docOption = await selects.nth(1).locator('option', { hasText: 'Aarav Deshmukh' }).first().getAttribute('value');
    await selects.nth(1).selectOption(docOption);

    await patientPage.fill('input[placeholder*="Cardiac Valve Repair"]', treatmentA);
    await patientPage.fill('textarea[placeholder*="symptoms"]', 'E2E mitral valve prolapse surgical assessment');
    await patientPage.fill('input[placeholder*="UAE"]', 'Oman');

    await patientPage.getByRole('button', { name: /Submit Medical Tourism Request/i }).click();
    await patientPage.waitForSelector(`text=${treatmentA}`, { timeout: 10000 });

    // WITHOUT REFRESHING Browser B, verify Hospital receives it live in Incoming Queue & NotificationBell updates
    await hospitalPage.waitForSelector(`text=${treatmentA}`, { timeout: 12000 });
    await screenshot(hospitalPage, '02-tourism-hospital-received-live.png');
    recordPass('3a. Patient submits -> Hospital Browser B receives LIVE without refresh');

    // Hospital clicks row and accepts
    await hospitalPage.locator('tr', { hasText: treatmentA }).first().click();
    await hospitalPage.waitForSelector('button:has-text("Accept Request")', { timeout: 10000 });
    await hospitalPage.fill('input[placeholder*="Preliminary consultation guidance"]', 'E2E Sahyadri care desk cleared dossier');
    await hospitalPage.getByRole('button', { name: /Accept Request/i }).click();
    await hospitalPage.waitForSelector('text=HOSPITAL_ACCEPTED', { timeout: 10000 });

    // WITHOUT REFRESHING Browser A, verify Patient badge updates to HOSPITAL_ACCEPTED
    const patCardA = patientPage.locator('.card', { hasText: treatmentA }).first();
    await patCardA.locator('text=HOSPITAL_ACCEPTED').waitFor({ timeout: 12000 });
    await screenshot(patientPage, '03-tourism-patient-hospital-accepted-live.png');
    recordPass('3b. Hospital accepts -> Patient Browser A transitions to HOSPITAL_ACCEPTED LIVE without refresh');

    // Doctor opens Medical Tourism in Browser C and accepts
    await doctorPage.goto(`${BASE_URL}/medical-tourism`, { waitUntil: 'networkidle' });
    await doctorPage.waitForSelector(`text=${treatmentA}`, { timeout: 10000 });
    await doctorPage.locator('.card', { hasText: treatmentA }).first().click();
    await doctorPage.waitForSelector('button:has-text("Accept Consultation")', { timeout: 10000 });
    await doctorPage.fill('textarea[placeholder*="Preliminary assessment"]', 'E2E Dr. Aarav approved tele-screening');
    await doctorPage.getByRole('button', { name: /Accept Consultation/i }).click();
    await doctorPage.waitForSelector('text=ACCEPTED', { timeout: 10000 });

    // WITHOUT REFRESHING Browser A & Browser B, verify final ACCEPTED appears live
    await patCardA.locator('span.badge', { hasText: /^ACCEPTED$/ }).waitFor({ timeout: 12000 });
    await hospitalPage.getByRole('button', { name: /Accepted & Coordination/i }).click();
    await hospitalPage.locator('tr', { hasText: treatmentA }).locator('span.badge', { hasText: /^ACCEPTED$/ }).waitFor({ timeout: 12000 });
    await screenshot(patientPage, '04-tourism-final-accepted-live.png');

    // Reload Browser A to confirm MySQL persistence
    await patientPage.reload({ waitUntil: 'networkidle' });
    await patientPage.getByRole('button', { name: /My Requests/i }).click();
    await patientPage.locator('.card', { hasText: treatmentA }).locator('span.badge', { hasText: /^ACCEPTED$/ }).waitFor({ timeout: 10000 });
    recordPass('3c. Doctor accepts -> Patient A & Hospital B show final ACCEPTED LIVE + persists across reload');

    // 4. Real-Time Scenario B: Additional Information Request & Mandatory Rejection
    await hospitalPage.getByRole('button', { name: /Incoming Queue/i }).click();
    await patientPage.getByRole('button', { name: /Submit Request/i }).click();
    const treatmentB = `E2E Info & Reject Flow ${Date.now()}`;
    const selectsB = patientPage.locator('form select');
    await selectsB.nth(0).selectOption(hospOption);
    await patientPage.fill('input[placeholder*="Cardiac Valve Repair"]', treatmentB);
    await patientPage.fill('textarea[placeholder*="symptoms"]', 'E2E lumbar spine evaluation');
    await patientPage.fill('input[placeholder*="UAE"]', 'Kenya');
    await patientPage.getByRole('button', { name: /Submit Medical Tourism Request/i }).click();
    await patientPage.waitForSelector(`text=${treatmentB}`, { timeout: 10000 });

    await hospitalPage.waitForSelector(`text=${treatmentB}`, { timeout: 12000 });
    await hospitalPage.locator('tr', { hasText: treatmentB }).first().click();
    await hospitalPage.getByRole('button', { name: /Request Info/i }).first().click();
    await hospitalPage.fill('textarea[placeholder*="echocardiogram"]', 'Please share recent lumbar MRI report');
    await hospitalPage.getByRole('button', { name: /Send Request/i }).click();

    const patCardB = patientPage.locator('.card', { hasText: treatmentB }).first();
    await patCardB.locator('text=ADDITIONAL_INFORMATION_REQUIRED').waitFor({ timeout: 12000 });
    await patCardB.click();
    await patientPage.waitForSelector('text=Please share recent lumbar MRI report', { timeout: 10000 });
    await patientPage.fill('textarea[placeholder*="requested clinical details"]', 'Uploaded L4-L5 MRI summary PDF');
    await patientPage.getByRole('button', { name: /Submit Information/i }).click();

    // Hospital receives response live -> Rejects with mandatory reason
    await hospitalPage.waitForSelector('text=Uploaded L4-L5 MRI summary PDF', { timeout: 12000 });
    await hospitalPage.getByRole('button', { name: /^Reject$/i }).click();
    await hospitalPage.fill('textarea[placeholder*="cannot accommodate"]', 'Robotic theatre booked for requested dates');
    await hospitalPage.getByRole('button', { name: /Confirm Rejection/i }).click();

    await patCardB.locator('span.badge', { hasText: /^REJECTED$/ }).waitFor({ timeout: 12000 });
    await patientPage.waitForSelector('text=Robotic theatre booked for requested dates', { timeout: 10000 });
    await screenshot(patientPage, '05-tourism-rejected-live.png');
    recordPass('4. Additional info request -> patient response -> hospital rejection LIVE end-to-end');

    // 5. Real-Time Appointment Booking, Double-Booking Prevention & Doctor Reschedule
    await doctorPage.goto(`${BASE_URL}/doctor/appointments`, { waitUntil: 'networkidle' });
    await patientPage.goto(`${BASE_URL}/appointments/book`, { waitUntil: 'networkidle' });

    const apptDate = futureDateString(14);
    const apptReason = `E2E Telehealth Consult ${Date.now()}`;
    const docSelectAppt = patientPage.locator('form select').first();
    const docApptVal = await docSelectAppt.locator('option', { hasText: 'Aarav Deshmukh' }).first().getAttribute('value');
    await docSelectAppt.selectOption(docApptVal);
    await patientPage.fill('input[type="date"]', apptDate);
    await patientPage.getByRole('button', { name: '16:00', exact: true }).waitFor({ timeout: 10000 });
    await patientPage.getByRole('button', { name: '16:00', exact: true }).click();
    await patientPage.fill('textarea', apptReason);
    await patientPage.click('button[type="submit"]');
    await patientPage.waitForSelector('text=Appointment Confirmed', { timeout: 12000 });

    // WITHOUT REFRESHING Doctor Browser C, verify appointment appears in DoctorAppointmentsPage
    await doctorPage.waitForSelector(`text=${apptReason}`, { timeout: 12000 });

    // Verify double-booking same slot via authenticated Patient API returns 409 Conflict
    const conflictStatus = await patientPage.evaluate(async ({ docId, date }) => {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('hs_token')}`,
        },
        body: JSON.stringify({ doctorId: Number(docId), appointmentDate: date, appointmentTime: '16:00', reason: 'E2E Duplicate' }),
      });
      return res.status;
    }, { docId: docApptVal, date: apptDate });
    assert.strictEqual(conflictStatus, 409, 'Double booking same slot must return 409 Conflict');

    // Patient opens Appointment History, Doctor reschedules appointment to 16:30 -> Patient updates LIVE
    await patientPage.goto(`${BASE_URL}/appointments/history`, { waitUntil: 'networkidle' });
    await patientPage.waitForSelector(`text=${apptReason}`, { timeout: 10000 });

    const docRow = doctorPage.locator('tr', { hasText: apptReason }).first();
    await docRow.getByRole('button', { name: /Reschedule/i }).click();
    await doctorPage.locator('.hs-modal select').selectOption('16:30');
    await doctorPage.getByRole('button', { name: /Confirm Reschedule/i }).click();
    await doctorPage.waitForSelector('text=rescheduled', { timeout: 10000 });

    await patientPage.locator('.card', { hasText: apptReason }).locator('text=16:30').waitFor({ timeout: 12000 });
    await screenshot(patientPage, '06-appointment-rescheduled-live.png');
    await patientPage.reload({ waitUntil: 'networkidle' });
    await patientPage.locator('.card', { hasText: apptReason }).locator('text=16:30').waitFor({ timeout: 10000 });
    recordPass('5. Appointment booking, 409 conflict prevention & real-time doctor reschedule');

    // 6. Real-Time Bed Availability Sync (Hospital /hospital/beds <-> Patient /hospitals/:id)
    await patientPage.goto(`${BASE_URL}/hospitals/${hospOption}`, { waitUntil: 'networkidle' });
    const availLocator = patientPage.locator('div', { hasText: /^\d+\s+Available$/ }).last();
    await availLocator.waitFor({ timeout: 10000 });
    const beforeAvailText = await availLocator.innerText();
    const beforeAvail = parseInt(beforeAvailText, 10);

    await hospitalPage.goto(`${BASE_URL}/hospital/beds`, { waitUntil: 'networkidle' });
    await hospitalPage.getByRole('button', { name: /^Occupy$/i }).first().click();
    const expectedAfterOccupy = `${beforeAvail - 1} Available`;
    await patientPage.waitForSelector(`text=${expectedAfterOccupy}`, { timeout: 12000 });
    await screenshot(patientPage, '07-bed-availability-live-sync.png');

    // Restore bed to AVAILABLE and verify live recovery
    await hospitalPage.getByRole('button', { name: /Occupied \(/i }).click();
    await hospitalPage.getByRole('button', { name: /^Available$/i }).first().click();
    await patientPage.waitForSelector(`text=${beforeAvailText}`, { timeout: 12000 });
    recordPass('6. Hospital bed update propagates LIVE to patient hospital details');

    // 7. Admin Dashboard & Verification Registry
    await loginViaUi(adminPage, 'admin@healthsphere.com', 'admin123');
    await adminPage.waitForSelector('text=Platform Administration & Governance', { timeout: 10000 });
    await adminPage.getByRole('button', { name: /Verifications & Approvals/i }).click();
    await adminPage.waitForSelector('text=PENDING', { timeout: 10000 });
    await screenshot(adminPage, '08-admin-verifications.png');
    recordPass('7. Admin real stats & pending doctor verification visibility');

    // Assert zero unexpected runtime/console errors
    assert.strictEqual(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join(' | ')}`);
    assert.strictEqual(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join(' | ')}`);
    recordPass('8. Zero uncaught browser console/page errors across all 4 roles');

    console.log('\nALL E2E SCENARIOS PASSED:', results.length);
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error('E2E FAILED:', err);
  process.exit(1);
});
