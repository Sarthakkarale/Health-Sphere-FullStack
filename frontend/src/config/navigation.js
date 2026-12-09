export const ROLES = {
  PATIENT: 'PATIENT',
  DOCTOR: 'DOCTOR',
  HOSPITAL: 'HOSPITAL',
  ADMIN: 'ADMIN',
};

export function normalizeRole(role) {
  return (role || '').replace(/^ROLE_/, '').toUpperCase();
}

export function getDashboardPath(role) {
  switch (normalizeRole(role)) {
    case ROLES.DOCTOR:
      return '/doctor/dashboard';
    case ROLES.HOSPITAL:
      return '/hospital/dashboard';
    case ROLES.ADMIN:
      return '/admin/dashboard';
    case ROLES.PATIENT:
    default:
      return '/patient/dashboard';
  }
}

/**
 * Centralized role-based sidebar definitions matching the original HealthSphere
 * role module architecture across PATIENT, DOCTOR, HOSPITAL, and ADMIN.
 */
export const SIDEBAR_CONFIG = {
  [ROLES.PATIENT]: [
    {
      heading: 'Dashboard',
      items: [
        { label: 'Dashboard', to: '/patient/dashboard', icon: 'LayoutDashboard', title: 'Patient Dashboard' },
      ],
    },
    {
      heading: 'Healthcare Services',
      items: [
        { label: 'Search Hospitals', to: '/hospitals', end: true, icon: 'Building2', title: 'Search Hospitals' },
        { label: 'Appointments', to: '/appointments/history', icon: 'CalendarCheck', title: 'Appointments & Booking' },
        { label: 'Health Passport', to: '/health-passport', icon: 'FileHeart', title: 'Health Passport' },
        { label: 'Medical Records', to: '/medical-records', icon: 'ClipboardList', title: 'Medical Records & Prescriptions' },
        { label: 'AI Health Assistant', to: '/ai-assistant', icon: 'Bot', title: 'AI Health Assistant' },
        { label: 'Emergency Assistance', to: '/emergency', icon: 'PhoneCall', title: 'Emergency Assistance', tone: 'danger' },
        { label: 'Medical Tourism', to: '/medical-tourism', icon: 'Plane', title: 'Medical Tourism' },
        { label: 'Compare Hospitals', to: '/hospitals/compare', icon: 'Scale', title: 'Compare Hospitals' },
      ],
    },
    {
      heading: 'Account',
      items: [
        { label: 'Notifications', to: '/notifications', icon: 'Bell', title: 'Notifications' },
        { label: 'Profile & Settings', to: '/profile', icon: 'Settings', title: 'Profile & Settings' },
      ],
    },
  ],

  [ROLES.DOCTOR]: [
    {
      heading: 'Doctor Workspace',
      items: [
        { label: 'Dashboard', to: '/doctor/dashboard', icon: 'LayoutDashboard', title: 'Doctor Dashboard' },
        { label: "Today's Schedule", to: '/doctor/today-schedule', icon: 'CalendarClock', title: "Today's Schedule" },
        { label: 'Appointments', to: '/doctor/appointments', icon: 'CalendarCheck', title: 'Appointments' },
        { label: 'Sessions', to: '/doctor/sessions', icon: 'Video', title: 'Consultation Sessions' },
        { label: 'Patient Details', to: '/doctor/patients', icon: 'Users', title: 'Authorized Patient Details' },
      ],
    },
    {
      heading: 'Clinical Management',
      items: [
        { label: 'Medical Reports & Prescription', to: '/doctor/clinical-records', icon: 'FilePlus2', title: 'Medical Reports & Prescriptions' },
        { label: 'Availability & Schedule', to: '/doctor/schedule', icon: 'Clock', title: 'Availability & Schedule' },
      ],
    },
    {
      heading: 'Professional Account',
      items: [
        { label: 'Doctor Profile', to: '/doctor/profile', icon: 'UserCog', title: 'Doctor Profile' },
        { label: 'Payment History', to: '/doctor/payments', icon: 'Receipt', title: 'Consultation Payment History' },
        { label: 'Medical Tourism', to: '/medical-tourism', icon: 'HeartHandshake', title: 'Medical Tourism Inquiries' },
      ],
    },
    {
      heading: 'Session',
      items: [
        { label: 'Logout', action: 'logout', icon: 'LogOut', title: 'Sign out', tone: 'danger' },
      ],
    },
  ],

  [ROLES.HOSPITAL]: [
    {
      heading: 'Hospital Workspace',
      items: [
        { label: 'Dashboard', to: '/hospital/dashboard', icon: 'LayoutDashboard', title: 'Hospital Dashboard' },
        { label: 'Doctors', to: '/hospital/doctors', icon: 'Stethoscope', title: 'Hospital Doctors' },
        { label: 'Departments', to: '/hospital/departments', icon: 'Building2', title: 'Departments' },
        { label: 'Beds', to: '/hospital/beds', icon: 'Bed', title: 'Bed Inventory' },
        { label: 'Appointments', to: '/hospital/appointments', icon: 'CalendarCheck', title: 'Hospital Appointments' },
      ],
    },
    {
      heading: 'Hospital Management',
      items: [
        { label: 'Payment History', to: '/hospital/payments', icon: 'Receipt', title: 'Payment History' },
        { label: 'Patient Reviews', to: '/hospital/reviews', icon: 'Star', title: 'Patient Reviews' },
        { label: 'Medical Tourism', to: '/medical-tourism', icon: 'Plane', title: 'Medical Tourism' },
        { label: 'Hospital Settings', to: '/hospital/settings', icon: 'Settings', title: 'Hospital Settings' },
      ],
    },
    {
      heading: 'Support',
      items: [
        { label: 'Help Center', to: '/hospital/help', icon: 'LifeBuoy', title: 'Help Center' },
      ],
    },
    {
      heading: 'Session',
      items: [
        { label: 'Logout', action: 'logout', icon: 'LogOut', title: 'Sign out', tone: 'danger' },
      ],
    },
  ],

  [ROLES.ADMIN]: [
    {
      heading: 'Platform Governance',
      items: [
        { label: 'Platform Overview', to: '/admin/dashboard', icon: 'LayoutDashboard', title: 'Admin Dashboard' },
        { label: 'User Directory', to: '/admin/users', icon: 'Users', title: 'User Management' },
        { label: 'Verifications', to: '/admin/verifications', icon: 'ShieldCheck', title: 'Verifications' },
        { label: 'Platform Analytics', to: '/admin/reports', icon: 'BarChart3', title: 'Analytics' },
      ],
    },
    {
      heading: 'Network Directory',
      items: [
        { label: 'Hospitals', to: '/hospitals', end: true, icon: 'Building2', title: 'Hospitals Directory' },
        { label: 'Doctors Directory', to: '/doctors', icon: 'Stethoscope', title: 'Doctors Directory' },
      ],
    },
    {
      heading: 'Account',
      items: [
        { label: 'Notifications', to: '/notifications', icon: 'Bell', title: 'Notifications' },
        { label: 'Platform Settings', to: '/profile', icon: 'Settings', title: 'Platform Settings' },
      ],
    },
  ],
};

export function getSidebarSections(role) {
  return SIDEBAR_CONFIG[normalizeRole(role)] || SIDEBAR_CONFIG[ROLES.PATIENT];
}

export function getEmergencyNavAction(role) {
  if (normalizeRole(role) === ROLES.PATIENT) {
    return { label: 'Emergency Assistance', to: '/emergency' };
  }
  return null;
}

export function getGlobalSearchConfig(role, pathname = '') {
  const normalized = normalizeRole(role);

  switch (normalized) {
    case ROLES.DOCTOR:
      return {
        placeholder: 'Search consultations or patients...',
        resolveTarget: (query) => {
          const encoded = encodeURIComponent(query);
          if (pathname.startsWith('/doctor/patients')) return `/doctor/patients?query=${encoded}`;
          if (pathname.startsWith('/medical-tourism')) return `/medical-tourism?query=${encoded}`;
          return `/doctor/appointments?query=${encoded}`;
        },
      };
    case ROLES.HOSPITAL:
      return {
        placeholder: 'Search appointments, doctors, beds...',
        resolveTarget: (query) => {
          const encoded = encodeURIComponent(query);
          if (pathname.startsWith('/hospital/doctors')) return `/hospital/doctors?query=${encoded}`;
          if (pathname.startsWith('/hospital/beds')) return `/hospital/beds?query=${encoded}`;
          if (pathname.startsWith('/medical-tourism')) return `/medical-tourism?query=${encoded}`;
          return `/hospital/appointments?query=${encoded}`;
        },
      };
    case ROLES.ADMIN:
      return {
        placeholder: 'Search hospitals, doctors, users...',
        resolveTarget: (query) => {
          const encoded = encodeURIComponent(query);
          if (pathname.startsWith('/doctors')) return `/doctors?query=${encoded}`;
          if (pathname.startsWith('/admin/users')) return `/admin/users?query=${encoded}`;
          return `/hospitals?query=${encoded}`;
        },
      };
    case ROLES.PATIENT:
    default:
      return {
        placeholder: 'Search hospitals or doctors...',
        resolveTarget: (query) => {
          const encoded = encodeURIComponent(query);
          if (pathname.startsWith('/doctors')) return `/doctors?query=${encoded}`;
          return `/hospitals?query=${encoded}`;
        },
      };
  }
}

export const ROUTE_ACCESS = {
  PATIENT_DASHBOARD: [ROLES.PATIENT],
  APPOINTMENT_BOOK: [ROLES.PATIENT],
  APPOINTMENT_HISTORY: [ROLES.PATIENT],
  HEALTH_PASSPORT: [ROLES.PATIENT],
  MEDICAL_RECORDS: [ROLES.PATIENT],
  AI_ASSISTANT: [ROLES.PATIENT],
  EMERGENCY: [ROLES.PATIENT],
  HOSPITALS_COMPARE: [ROLES.PATIENT],
  HOSPITALS_DIRECTORY: [ROLES.PATIENT, ROLES.ADMIN],
  DOCTORS_DIRECTORY: [ROLES.PATIENT, ROLES.ADMIN],
  MEDICAL_TOURISM: [ROLES.PATIENT, ROLES.DOCTOR, ROLES.HOSPITAL],
  DOCTOR_WORKSPACE: [ROLES.DOCTOR],
  HOSPITAL_WORKSPACE: [ROLES.HOSPITAL],
  ADMIN_WORKSPACE: [ROLES.ADMIN],
};
