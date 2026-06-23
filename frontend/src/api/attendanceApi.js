import api from './axios';

export async function fetchAttendanceStats() {
  const { data } = await api.get('/attendance/stats');
  return data;
}

export async function fetchTodayAttendance(search = '') {
  const params = search.trim() ? { search: search.trim() } : {};
  const { data } = await api.get('/attendance/today', { params });
  return data;
}

export async function fetchStudentAttendanceHistory(studentId) {
  const { data } = await api.get(`/attendance/student/${studentId}`);
  return data;
}

export async function fetchStudentAttendanceSummary(studentId) {
  const { data } = await api.get(`/attendance/student/${studentId}/summary`);
  return data;
}

export async function fetchStudentMonthlyReport(studentId, month, year) {
  const { data } = await api.get(`/attendance/student/${studentId}/monthly`, {
    params: { month, year },
  });
  return data;
}

export async function markAttendance(payload) {
  const { data } = await api.post('/attendance', payload);
  return data;
}

export async function bulkMarkAttendance(payload) {
  const { data } = await api.post('/attendance/bulk', payload);
  return data;
}

export async function updateAttendance(id, payload) {
  const { data } = await api.put(`/attendance/${id}`, payload);
  return data;
}

export async function deleteAttendance(id) {
  const { data } = await api.delete(`/attendance/${id}`);
  return data;
}

export async function exportAttendanceCsv() {
  const response = await api.get('/attendance/export', { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'attendance.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
