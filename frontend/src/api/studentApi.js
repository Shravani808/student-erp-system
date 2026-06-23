import api from './axios';

export async function fetchStudents(search = '') {
  const params = search.trim() ? { search: search.trim() } : {};
  const { data } = await api.get('/students', { params });
  return data;
}

export async function fetchStudentStats() {
  const { data } = await api.get('/students/stats');
  return data;
}

export async function fetchStudentById(id) {
  const { data } = await api.get(`/students/${id}`);
  return data;
}

export async function createStudent(student) {
  const { data } = await api.post('/students', student);
  return data;
}

export async function updateStudent(id, student) {
  const { data } = await api.put(`/students/${id}`, student);
  return data;
}

export async function deleteStudent(id) {
  const { data } = await api.delete(`/students/${id}`);
  return data;
}

export async function exportStudentsCsv() {
  const response = await api.get('/students/export', {
    responseType: 'blob',
  });

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'students.csv');
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
