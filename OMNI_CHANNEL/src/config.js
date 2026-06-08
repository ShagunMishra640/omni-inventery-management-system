export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export const ENDPOINTS = {
  ADMIN_LOGIN: `${API_BASE_URL}/admin/login`,
  ADMIN_REGISTER: `${API_BASE_URL}/admin/register`,
  PRODUCTS: `${API_BASE_URL}/products`,
  USERS: `${API_BASE_URL}/users`,
  DASHBOARD_STATS: `${API_BASE_URL}/dashboard/stats`,
  DASHBOARD_CHARTS: `${API_BASE_URL}/dashboard/charts-and-orders`,
  ORDER_CREATE: `${API_BASE_URL}/order/create`,
};