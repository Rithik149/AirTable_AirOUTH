import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

function getAuthHeaders() {
  const token = localStorage.getItem('jwt');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function createForm(payload) {
  const res = await axios.post(`${API_BASE}/api/forms`, payload, { headers: getAuthHeaders() });
  return res.data;
}

export async function listForms() {
  const res = await axios.get(`${API_BASE}/api/forms`, { headers: getAuthHeaders() });
  return res.data;
}

export async function getForm(formId) {
  const res = await axios.get(`${API_BASE}/api/forms/${formId}`, { headers: getAuthHeaders() });
  return res.data;
}

export async function submitForm(formId, answers) {
  const res = await axios.post(`${API_BASE}/api/forms/${formId}/submit`, { answers });
  return res.data;
}
