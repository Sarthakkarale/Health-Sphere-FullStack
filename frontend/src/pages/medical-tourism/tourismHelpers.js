export const TOURISM_TIMELINE_STEPS = [
  { key: 'PENDING', label: 'Submitted' },
  { key: 'UNDER_REVIEW', label: 'In Review' },
  { key: 'ACCEPTED', label: 'Approved' },
  { key: 'CONSULTATION_SCHEDULED', label: 'Scheduled' },
  { key: 'IN_PROGRESS', label: 'In Care' },
  { key: 'COMPLETED', label: 'Completed' }
];

export function getTourismStatusBadge(status) {
  switch ((status || '').toUpperCase()) {
    case 'ACCEPTED':
    case 'COMPLETED':
    case 'TREATMENT_COMPLETED':
      return 'badge-success';
    case 'HOSPITAL_ACCEPTED':
    case 'DOCTOR_ACCEPTED':
    case 'CONSULTATION_SCHEDULED':
    case 'IN_PROGRESS':
      return 'badge-info';
    case 'ADDITIONAL_INFORMATION_REQUIRED':
      return 'badge-warning';
    case 'REJECTED':
    case 'CANCELLED':
    case 'DECLINED':
      return 'badge-danger';
    case 'UNDER_REVIEW':
      return 'badge-indigo';
    case 'PENDING':
    default:
      return 'badge-primary';
  }
}

export function formatTourismDate(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatTourismDateTime(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function readFileAsAttachment(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected'));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      reject(new Error('File size must be under 2 MB.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        fileName: file.name,
        fileType: file.type || 'application/octet-stream',
        fileSizeBytes: file.size,
        fileData: String(reader.result || '')
      });
    };
    reader.onerror = () => reject(new Error('Unable to read file.'));
    reader.readAsDataURL(file);
  });
}

