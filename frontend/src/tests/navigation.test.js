import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLES,
  ROUTE_ACCESS,
  getDashboardPath,
  getEmergencyNavAction,
  getGlobalSearchConfig,
  getSidebarSections,
} from '../config/navigation.js';

function flatItems(role) {
  return getSidebarSections(role).flatMap((section) => section.items);
}

test('Original HealthSphere role-specific sidebar structures and RBAC rules', async (t) => {
  await t.test('Patient sidebar matches Dashboard, Healthcare Services (+Compare), and Account headings', () => {
    const sections = getSidebarSections(ROLES.PATIENT);
    assert.deepEqual(
      sections.map((s) => s.heading),
      ['Dashboard', 'Healthcare Services', 'Account']
    );
    const items = flatItems(ROLES.PATIENT);
    assert.deepEqual(
      items.map((i) => i.label),
      [
        'Dashboard',
        'Search Hospitals',
        'Appointments',
        'Health Passport',
        'Medical Records',
        'AI Health Assistant',
        'Emergency Assistance',
        'Medical Tourism',
        'Compare Hospitals',
        'Notifications',
      ]
    );
    assert.deepEqual(
      items.map((i) => i.to),
      [
        '/patient/dashboard',
        '/hospitals',
        '/appointments/history',
        '/health-passport',
        '/medical-records',
        '/ai-assistant',
        '/emergency',
        '/medical-tourism',
        '/hospitals/compare',
        '/notifications',
      ]
    );
    assert.ok(!items.some((i) => i.label === 'Profile & Settings'));
  });

  await t.test('Doctor sidebar matches Doctor Workspace, Clinical Management, Professional Account, Session', () => {
    const sections = getSidebarSections(ROLES.DOCTOR);
    assert.deepEqual(
      sections.map((s) => s.heading),
      ['Doctor Workspace', 'Clinical Management', 'Professional Account', 'Session']
    );
    const items = flatItems(ROLES.DOCTOR);
    assert.deepEqual(
      items.map((i) => i.label),
      [
        'Dashboard',
        "Today's Schedule",
        'Appointments',
        'Sessions',
        'Patient Details',
        'Medical Reports & Prescription',
        'Availability & Schedule',
        'Doctor Profile',
        'Payment History',
        'Medical Tourism',
        'Logout',
      ]
    );
    const paths = items.map((i) => i.to).filter(Boolean);
    assert.ok(!paths.includes('/hospitals/compare'));
    assert.ok(!paths.includes('/health-passport'));
    assert.ok(!paths.includes('/medical-records'));
    assert.ok(!paths.includes('/hospitals'));
  });

  await t.test('Hospital sidebar matches Hospital Workspace, Hospital Management, Support, Session', () => {
    const sections = getSidebarSections(ROLES.HOSPITAL);
    assert.deepEqual(
      sections.map((s) => s.heading),
      ['Hospital Workspace', 'Hospital Management', 'Support', 'Session']
    );
    const items = flatItems(ROLES.HOSPITAL);
    assert.deepEqual(
      items.map((i) => i.label),
      [
        'Dashboard',
        'Doctors',
        'Departments',
        'Beds',
        'Appointments',
        'Payment History',
        'Patient Reviews',
        'Medical Tourism',
        'Hospital Settings',
        'Help Center',
        'Logout',
      ]
    );
    const paths = items.map((i) => i.to).filter(Boolean);
    assert.ok(!paths.includes('/hospitals/compare'));
    assert.ok(!paths.includes('/health-passport'));
    assert.ok(!paths.includes('/medical-records'));
    assert.ok(!paths.includes('/hospitals'));
  });

  await t.test('Admin sidebar preserves Platform Governance, Network Directory, and Account without Compare Hospitals', () => {
    const sections = getSidebarSections(ROLES.ADMIN);
    assert.deepEqual(
      sections.map((s) => s.heading),
      ['Platform Governance', 'Network Directory', 'Account']
    );
    const items = flatItems(ROLES.ADMIN);
    const paths = items.map((i) => i.to);
    assert.deepEqual(paths, [
      '/admin/dashboard',
      '/admin/users',
      '/admin/verifications',
      '/admin/reports',
      '/hospitals',
      '/doctors',
      '/notifications',
    ]);
    assert.ok(!items.some((i) => i.label === 'Platform Settings'));
    assert.ok(!paths.includes('/hospitals/compare'));
  });

  await t.test('Emergency navbar action is restricted to Patient', () => {
    assert.deepEqual(getEmergencyNavAction(ROLES.PATIENT), {
      label: 'Emergency Assistance',
      to: '/emergency',
    });
    assert.equal(getEmergencyNavAction(ROLES.DOCTOR), null);
    assert.equal(getEmergencyNavAction(ROLES.HOSPITAL), null);
    assert.equal(getEmergencyNavAction(ROLES.ADMIN), null);
  });

  await t.test('Global search routes each role strictly within its authorized routes', () => {
    assert.equal(getGlobalSearchConfig(ROLES.PATIENT, '/patient/dashboard').resolveTarget('cardio'), '/hospitals?query=cardio');
    assert.equal(getGlobalSearchConfig(ROLES.DOCTOR, '/doctor/dashboard').resolveTarget('john'), '/doctor/appointments?query=john');
    assert.equal(getGlobalSearchConfig(ROLES.DOCTOR, '/doctor/patients').resolveTarget('john'), '/doctor/patients?query=john');
    assert.equal(getGlobalSearchConfig(ROLES.HOSPITAL, '/hospital/dashboard').resolveTarget('sarah'), '/hospital/appointments?query=sarah');
    assert.equal(getGlobalSearchConfig(ROLES.HOSPITAL, '/hospital/doctors').resolveTarget('jenkins'), '/hospital/doctors?query=jenkins');
    assert.equal(getGlobalSearchConfig(ROLES.ADMIN, '/admin/users').resolveTarget('admin'), '/admin/users?query=admin');
  });

  await t.test('Route access policies enforce role isolation', () => {
    assert.deepEqual(ROUTE_ACCESS.HOSPITALS_COMPARE, [ROLES.PATIENT]);
    assert.deepEqual(ROUTE_ACCESS.MEDICAL_RECORDS, [ROLES.PATIENT]);
    assert.deepEqual(ROUTE_ACCESS.HEALTH_PASSPORT, [ROLES.PATIENT]);
    assert.deepEqual(ROUTE_ACCESS.DOCTOR_WORKSPACE, [ROLES.DOCTOR]);
    assert.deepEqual(ROUTE_ACCESS.HOSPITAL_WORKSPACE, [ROLES.HOSPITAL]);
    assert.deepEqual(ROUTE_ACCESS.ADMIN_WORKSPACE, [ROLES.ADMIN]);
    assert.deepEqual(ROUTE_ACCESS.MEDICAL_TOURISM, [ROLES.PATIENT, ROLES.DOCTOR, ROLES.HOSPITAL]);
  });

  await t.test('Dashboard redirect maps all four roles accurately', () => {
    assert.equal(getDashboardPath('ROLE_PATIENT'), '/patient/dashboard');
    assert.equal(getDashboardPath('ROLE_DOCTOR'), '/doctor/dashboard');
    assert.equal(getDashboardPath('ROLE_HOSPITAL'), '/hospital/dashboard');
    assert.equal(getDashboardPath('ROLE_ADMIN'), '/admin/dashboard');
  });
});
