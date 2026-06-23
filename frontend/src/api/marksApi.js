import api from './axios';

export async function fetchSubjects() {
  const { data } = await api.get('/subjects');
  return data;
}

export async function createSubject(subject_name) {
  const { data } = await api.post('/subjects', { subject_name });
  return data;
}

export async function fetchStudentMarks(studentId) {
  const { data } = await api.get(`/marks/student/${studentId}`);
  return data;
}

export async function fetchStudentMarksSummary(studentId) {
  const { data } = await api.get(`/marks/student/${studentId}/summary`);
  return data;
}

export async function createMark(payload) {
  const { data } = await api.post('/marks', payload);
  return data;
}

export async function updateMark(id, payload) {
  const { data } = await api.put(`/marks/${id}`, payload);
  return data;
}

export async function deleteMark(id) {
  const { data } = await api.delete(`/marks/${id}`);
  return data;
}
