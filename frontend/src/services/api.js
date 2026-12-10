/**
 * Health-Sphere API Client
 * Centralized HTTP service for connecting React to Spring Boot REST endpoints
 */

const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('hs_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('hs_token', token);
  } else {
    localStorage.removeItem('hs_token');
  }
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);
    const result = await response.json().catch(() => ({ success: false, message: 'Invalid response from server' }));

    if (!response.ok) {
      if (response.status === 401 && endpoint !== '/auth/login' && endpoint !== '/auth/register') {
        setToken(null);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('hs:unauthorized'));
        }
      }
      const errorMsg = result?.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return result.data !== undefined ? result.data : result;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getCurrentUser: () => request('/auth/me'),
  updateCurrentUser: (profileData) => request('/auth/me', { method: 'PUT', body: JSON.stringify(profileData) }),

  // Patient
  getPatientDashboard: () => request('/patient/dashboard'),
  getPatientVitals: () => request('/patient/vitals'),
  updatePatientVitals: (vitals) => request('/patient/vitals', { method: 'PUT', body: JSON.stringify(vitals) }),
  getPatientRecords: () => request('/patient/medical-records'),
  getPatientPrescriptions: () => request('/patient/prescriptions'),

  // Doctor
  getDoctorDashboard: () => request('/doctor/dashboard'),
  getDoctorAppointments: () => request('/doctor/appointments'),
  updateDoctorAppointmentStatus: (id, status) =>
    request(`/doctor/appointments/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  rescheduleDoctorAppointment: (id, appointmentDate, appointmentTime) =>
    request(`/doctor/appointments/${id}/reschedule`, {
      method: 'PUT',
      body: JSON.stringify({ appointmentDate, appointmentTime }),
    }),
  getDoctorTodaySchedule: () => request('/doctor/schedule/today'),
  getDoctorPatients: () => request('/doctor/patients'),
  getDoctorPatientDetail: (patientId) => request(`/doctor/patients/${patientId}`),
  getDoctorAvailability: () => request('/doctor/availability'),
  updateDoctorAvailability: (avail) => request('/doctor/availability', { method: 'PUT', body: JSON.stringify(avail) }),
  getDoctorProfile: () => request('/doctor/profile'),
  updateDoctorProfile: (profile) => request('/doctor/profile', { method: 'PUT', body: JSON.stringify(profile) }),
  getDoctorPayments: () => request('/doctor/payments'),
  getDoctorRecords: () => request('/doctor/medical-records'),
  createDoctorRecord: (record) => request('/doctor/medical-records', { method: 'POST', body: JSON.stringify(record) }),
  getDoctorPrescriptions: () => request('/doctor/prescriptions'),
  createDoctorPrescription: (rx) => request('/doctor/prescriptions', { method: 'POST', body: JSON.stringify(rx) }),

  // Hospital
  getHospitalDashboard: () => request('/hospital/dashboard'),
  getHospitalProfile: () => request('/hospital/profile'),
  updateHospitalProfile: (profile) => request('/hospital/profile', { method: 'PUT', body: JSON.stringify(profile) }),
  getHospitalDoctors: () => request('/hospital/doctors'),
  getAvailableDoctorsForHospital: () => request('/hospital/doctors/available'),
  associateHospitalDoctor: (doctorId) => request(`/hospital/doctors/${doctorId}/associate`, { method: 'POST' }),
  unassociateHospitalDoctor: (doctorId) => request(`/hospital/doctors/${doctorId}`, { method: 'DELETE' }),
  getHospitalWards: () => request('/hospital/wards'),
  getHospitalBeds: () => request('/hospital/beds'),
  createHospitalBed: (bed) => request('/hospital/beds', { method: 'POST', body: JSON.stringify(bed) }),
  updateBedStatus: (bedId, data) => request(`/hospital/beds/${bedId}`, { method: 'PUT', body: JSON.stringify(data) }),
  getHospitalDepartments: () => request('/hospital/departments'),
  createDepartment: (dept) => request('/hospital/departments', { method: 'POST', body: JSON.stringify(dept) }),
  updateDepartment: (deptId, dept) => request(`/hospital/departments/${deptId}`, { method: 'PUT', body: JSON.stringify(dept) }),
  getHospitalAppointments: () => request('/hospital/appointments'),
  updateHospitalAppointmentStatus: (id, status) =>
    request(`/hospital/appointments/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
  getHospitalPayments: () => request('/hospital/payments'),
  getHospitalOwnReviews: () => request('/hospital/reviews'),
  getHospitalTourism: () => request('/hospital/medical-tourism'),
  getHospitalTourismAnalytics: () => request('/hospital/medical-tourism/analytics'),
  getHospitalTourismDoctors: () => request('/hospital/medical-tourism/doctors'),
  acceptHospitalTourism: (id, payload) =>
    request(`/hospital/medical-tourism/${id}/accept`, { method: 'POST', body: JSON.stringify(payload || {}) }),
  rejectHospitalTourism: (id, payload) =>
    request(`/hospital/medical-tourism/${id}/reject`, { method: 'POST', body: JSON.stringify(payload) }),
  requestInfoHospitalTourism: (id, payload) =>
    request(`/hospital/medical-tourism/${id}/request-info`, { method: 'POST', body: JSON.stringify(payload) }),
  assignDoctorHospitalTourism: (id, payload) =>
    request(`/hospital/medical-tourism/${id}/assign-doctor`, { method: 'POST', body: JSON.stringify(payload) }),
  updateTourismStatus: (id, status, notes, internalNotes) =>
    request(`/hospital/medical-tourism/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, coordinationNotes: notes, internalNotes }),
    }),
  addInternalHospitalTourismNote: (id, internalNotes) =>
    request(`/hospital/medical-tourism/${id}/internal-note`, {
      method: 'POST',
      body: JSON.stringify({ internalNotes }),
    }),

  // Doctor Medical Tourism
  getDoctorTourism: () => request('/doctor/medical-tourism'),
  acceptDoctorTourism: (id, payload) =>
    request(`/doctor/medical-tourism/${id}/accept`, { method: 'POST', body: JSON.stringify(payload || {}) }),
  declineDoctorTourism: (id, payload) =>
    request(`/doctor/medical-tourism/${id}/decline`, { method: 'POST', body: JSON.stringify(payload) }),
  requestInfoDoctorTourism: (id, payload) =>
    request(`/doctor/medical-tourism/${id}/request-info`, { method: 'POST', body: JSON.stringify(payload) }),
  proposeDoctorTourismAvailability: (id, payload) =>
    request(`/doctor/medical-tourism/${id}/availability`, { method: 'POST', body: JSON.stringify(payload) }),
  addDoctorTourismNotes: (id, notes) =>
    request(`/doctor/medical-tourism/${id}/notes`, { method: 'POST', body: JSON.stringify({ notes }) }),

  // Public Search & Directories
  searchHospitals: (query = '', city = '', type = '') => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (city) params.append('city', city);
    if (type) params.append('type', type);
    return request(`/public/hospitals?${params.toString()}`);
  },
  getHospital: (id) => request(`/public/hospitals/${id}`),
  compareHospitals: (ids) => request(`/public/hospitals/compare?ids=${ids.join(',')}`),

  searchDoctors: (query = '', specialization = '', hospitalId = '') => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (specialization) params.append('specialization', specialization);
    if (hospitalId) params.append('hospitalId', hospitalId);
    return request(`/public/doctors?${params.toString()}`);
  },
  getDoctor: (id) => request(`/public/doctors/${id}`),
  getDoctorSlots: (id, dateStr) => request(`/public/doctors/${id}/slots?date=${dateStr}`),

  // Appointments
  bookAppointment: (data) => request('/appointments', { method: 'POST', body: JSON.stringify(data) }),
  getMyAppointments: () => request('/appointments/my'),
  cancelAppointment: (id) => request(`/appointments/${id}/cancel`, { method: 'PUT' }),

  // Reviews
  submitReview: (review) => request('/reviews', { method: 'POST', body: JSON.stringify(review) }),
  getDoctorReviews: (docId) => request(`/reviews/doctor/${docId}`),
  getHospitalReviews: (hospId) => request(`/reviews/hospital/${hospId}`),

  // Medical Tourism (Patient & Common)
  createTourismRequest: (data) => request('/medical-tourism', { method: 'POST', body: JSON.stringify(data) }),
  getMyTourismRequests: () => request('/medical-tourism/my'),
  getTourismRequestDetails: (id) => request(`/medical-tourism/${id}`),
  getTourismRequestHistory: (id) => request(`/medical-tourism/${id}/history`),
  getTourismStatuses: () => request('/medical-tourism/statuses'),
  cancelTourismRequest: (id, reason) =>
    request(`/medical-tourism/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason: reason || '' }) }),
  respondTourismInfoRequest: (id, payload) =>
    request(`/medical-tourism/${id}/respond`, { method: 'POST', body: JSON.stringify(payload) }),
  uploadTourismAttachment: (id, attachment) =>
    request(`/medical-tourism/${id}/attachments`, { method: 'POST', body: JSON.stringify(attachment) }),

  // AI Assistant
  analyzeSymptoms: (prompt) => request('/ai/symptom-check', { method: 'POST', body: JSON.stringify({ prompt }) }),

  // Notifications
  getNotifications: () => request('/notifications'),
  getUnreadCount: () => request('/notifications/unread-count'),
  markNotificationRead: (id) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'PUT' }),

  // Emergency
  getEmergencyContacts: () => request('/emergency/contacts'),

  // Admin
  getAdminStats: () => request('/admin/stats'),
  getAdminUsers: () => request('/admin/users'),
  getAdminHospitals: () => request('/admin/hospitals'),
  getAdminDoctors: () => request('/admin/doctors'),
  updateUserStatus: (userId, status) => request(`/admin/users/${userId}/status?status=${status}`, { method: 'PUT' }),
  verifyHospital: (hospitalId, status) => request(`/admin/hospitals/${hospitalId}/verify?status=${status}`, { method: 'PUT' }),
  verifyDoctor: (doctorId, status) => request(`/admin/doctors/${doctorId}/verify?status=${status}`, { method: 'PUT' }),
};
