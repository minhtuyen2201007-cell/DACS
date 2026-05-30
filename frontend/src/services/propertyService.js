import api from './api.js';

export async function searchProperties(params) {
  const { data } = await api.get('/properties', { params });
  return data;
}

export async function getProperty(id) {
  const { data } = await api.get(`/properties/${id}`);
  return data;
}

export async function createProperty(formData) {
  const { data } = await api.post('/properties', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateProperty(id, payload) {
  const { data } = await api.put(`/properties/${id}`, payload);
  return data;
}

export async function deleteProperty(id) {
  const { data } = await api.delete(`/properties/${id}`);
  return data;
}

export async function getMyListings(params) {
  const { data } = await api.get('/properties/seller/mine', { params });
  return data;
}

export async function getDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data;
}

export async function getUsers(params) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function toggleUserActive(id, is_active) {
  const { data } = await api.patch(`/admin/users/${id}/active`, { is_active });
  return data;
}

export async function getTransactions(params) {
  const { data } = await api.get('/admin/transactions', { params });
  return data;
}

export async function updateTransactionStatus(id, status, notes) {
  const { data } = await api.patch(`/admin/transactions/${id}/status`, { status, notes });
  return data;
}
