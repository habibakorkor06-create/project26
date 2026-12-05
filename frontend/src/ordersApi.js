import { API, getHeaders } from './storeApi';

// Sends a request to /api/orders and returns the answer
async function request(path, method = 'GET') {
  const res = await fetch(`${API}/orders${path}`, {
    method,
    headers: getHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// Customer
export const getMyOrders = () => request('/my');
export const cancelOrder = (id) => request(`/${id}/cancel`, 'PATCH');

// Store owner
export const getStoreOrders = () => request('/store');
export const markCollected = (id) => request(`/${id}/collect`, 'PATCH');