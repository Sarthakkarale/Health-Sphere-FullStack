import test from 'node:test';
import assert from 'node:assert/strict';

test('Frontend API client structure and endpoints validation', async (t) => {
  // Read API client module definitions
  const { api } = await import('../services/api.js');

  await t.test('Auth endpoints are registered', () => {
    assert.strictEqual(typeof api.login, 'function');
    assert.strictEqual(typeof api.register, 'function');
    assert.strictEqual(typeof api.getCurrentUser, 'function');
    assert.strictEqual(typeof api.updateCurrentUser, 'function');
  });

  await t.test('Patient endpoints are registered', () => {
    assert.strictEqual(typeof api.getPatientDashboard, 'function');
    assert.strictEqual(typeof api.getPatientVitals, 'function');
    assert.strictEqual(typeof api.updatePatientVitals, 'function');
    assert.strictEqual(typeof api.getPatientRecords, 'function');
    assert.strictEqual(typeof api.getPatientPrescriptions, 'function');
  });

  await t.test('Doctor endpoints are registered', () => {
    assert.strictEqual(typeof api.getDoctorDashboard, 'function');
    assert.strictEqual(typeof api.getDoctorAppointments, 'function');
    assert.strictEqual(typeof api.updateDoctorAppointmentStatus, 'function');
    assert.strictEqual(typeof api.rescheduleDoctorAppointment, 'function');
    assert.strictEqual(typeof api.getDoctorTodaySchedule, 'function');
    assert.strictEqual(typeof api.getDoctorPatients, 'function');
    assert.strictEqual(typeof api.getDoctorPatientDetail, 'function');
    assert.strictEqual(typeof api.getDoctorAvailability, 'function');
    assert.strictEqual(typeof api.updateDoctorAvailability, 'function');
    assert.strictEqual(typeof api.getDoctorProfile, 'function');
    assert.strictEqual(typeof api.updateDoctorProfile, 'function');
    assert.strictEqual(typeof api.getDoctorPayments, 'function');
    assert.strictEqual(typeof api.getDoctorRecords, 'function');
    assert.strictEqual(typeof api.getDoctorPrescriptions, 'function');
  });

  await t.test('Hospital endpoints are registered', () => {
    assert.strictEqual(typeof api.getHospitalDashboard, 'function');
    assert.strictEqual(typeof api.getHospitalProfile, 'function');
    assert.strictEqual(typeof api.updateHospitalProfile, 'function');
    assert.strictEqual(typeof api.getHospitalDoctors, 'function');
    assert.strictEqual(typeof api.associateHospitalDoctor, 'function');
    assert.strictEqual(typeof api.unassociateHospitalDoctor, 'function');
    assert.strictEqual(typeof api.getHospitalWards, 'function');
    assert.strictEqual(typeof api.getHospitalBeds, 'function');
    assert.strictEqual(typeof api.createHospitalBed, 'function');
    assert.strictEqual(typeof api.updateBedStatus, 'function');
    assert.strictEqual(typeof api.getHospitalDepartments, 'function');
    assert.strictEqual(typeof api.updateDepartment, 'function');
    assert.strictEqual(typeof api.getHospitalAppointments, 'function');
    assert.strictEqual(typeof api.updateHospitalAppointmentStatus, 'function');
    assert.strictEqual(typeof api.getHospitalPayments, 'function');
    assert.strictEqual(typeof api.getHospitalOwnReviews, 'function');
  });

  await t.test('Public directory and comparison endpoints are registered', () => {
    assert.strictEqual(typeof api.searchHospitals, 'function');
    assert.strictEqual(typeof api.getHospital, 'function');
    assert.strictEqual(typeof api.compareHospitals, 'function');
    assert.strictEqual(typeof api.searchDoctors, 'function');
    assert.strictEqual(typeof api.getDoctor, 'function');
    assert.strictEqual(typeof api.getDoctorSlots, 'function');
  });

  await t.test('Appointment booking & conflict endpoints are registered', () => {
    assert.strictEqual(typeof api.bookAppointment, 'function');
    assert.strictEqual(typeof api.getMyAppointments, 'function');
    assert.strictEqual(typeof api.cancelAppointment, 'function');
  });

  await t.test('AI Assistant & Medical Tourism endpoints are registered', () => {
    assert.strictEqual(typeof api.analyzeSymptoms, 'function');
    assert.strictEqual(typeof api.createTourismRequest, 'function');
    assert.strictEqual(typeof api.getMyTourismRequests, 'function');
    assert.strictEqual(typeof api.getTourismRequestDetails, 'function');
    assert.strictEqual(typeof api.cancelTourismRequest, 'function');
    assert.strictEqual(typeof api.respondTourismInfoRequest, 'function');
    assert.strictEqual(typeof api.getHospitalTourism, 'function');
    assert.strictEqual(typeof api.getHospitalTourismAnalytics, 'function');
    assert.strictEqual(typeof api.acceptHospitalTourism, 'function');
    assert.strictEqual(typeof api.rejectHospitalTourism, 'function');
    assert.strictEqual(typeof api.assignDoctorHospitalTourism, 'function');
    assert.strictEqual(typeof api.getDoctorTourism, 'function');
    assert.strictEqual(typeof api.acceptDoctorTourism, 'function');
    assert.strictEqual(typeof api.declineDoctorTourism, 'function');
    assert.strictEqual(typeof api.proposeDoctorTourismAvailability, 'function');
  });

  await t.test('Notification & Emergency endpoints are registered', () => {
    assert.strictEqual(typeof api.getNotifications, 'function');
    assert.strictEqual(typeof api.getUnreadCount, 'function');
    assert.strictEqual(typeof api.markNotificationRead, 'function');
    assert.strictEqual(typeof api.getEmergencyContacts, 'function');
  });
});
