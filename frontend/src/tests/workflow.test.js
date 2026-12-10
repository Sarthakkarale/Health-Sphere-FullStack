import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getSidebarSections, ROLES } from '../config/navigation.js';

test('Frontend route consistency and 401 session expiration handling', async (t) => {
  await t.test('Every sidebar path across all 4 roles is registered as a Route in App.jsx', () => {
    const appSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/App.jsx'),
      'utf8'
    );
    const routeMatches = Array.from(appSource.matchAll(/path="([^"]+)"/g)).map((m) => m[1]);
    const routeSet = new Set(routeMatches);

    for (const role of Object.values(ROLES)) {
      const items = getSidebarSections(role).flatMap((s) => s.items);
      for (const item of items) {
        if (item.to) {
          assert.ok(
            routeSet.has(item.to),
            `Sidebar link "${item.label}" (${item.to}) for role ${role} must match a Route in App.jsx`
          );
        }
      }
    }
  });

  await t.test('API client clears expired hs_token and emits hs:unauthorized on non-auth 401 responses', async () => {
    const storage = new Map([['hs_token', 'expired.jwt.token']]);
    const events = [];

    globalThis.localStorage = {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    };
    globalThis.window = {
      dispatchEvent: (ev) => events.push(ev.type),
    };
    globalThis.CustomEvent = class {
      constructor(type) {
        this.type = type;
      }
    };
    globalThis.fetch = async () => ({
      ok: false,
      status: 401,
      json: async () => ({ success: false, message: 'Authentication required or token expired.' }),
    });

    const { api } = await import(`../services/api.js?ts=${Date.now()}`);

    await assert.rejects(() => api.getPatientDashboard(), /Authentication required or token expired/);
    assert.equal(storage.get('hs_token'), undefined, 'Expired hs_token must be removed after 401');
    assert.deepEqual(events, ['hs:unauthorized']);
  });

  await t.test('HospitalDashboard initializes departments before reading it and BookAppointment has no fake slot fallback', () => {
    const hospDashSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/hospital/HospitalDashboard.jsx'),
      'utf8'
    );
    const declIdx = hospDashSource.indexOf('const departments = data?.departments');
    const useIdx = hospDashSource.indexOf('departments.filter');
    assert.ok(declIdx > 0 && useIdx > declIdx, 'departments must be declared before departments.filter');

    const bookApptSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src/pages/appointments/BookAppointmentPage.jsx'),
      'utf8'
    );
    assert.ok(!bookApptSource.includes('09:00 AM'), 'BookAppointmentPage must not hardcode fake fallback slots');
  });

  await t.test('Admin verification endpoints exist on api client', async () => {
    const { api } = await import('../services/api.js');
    assert.strictEqual(typeof api.getAdminHospitals, 'function');
    assert.strictEqual(typeof api.getAdminDoctors, 'function');
  });
});
