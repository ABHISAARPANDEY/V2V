import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Auth API
export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
};

// Admin API
export const adminApi = {
  getOverview: async () => {
    const response = await api.get('/admin/overview');
    return response.data;
  },
};

// Detections API
export const detectionsApi = {
  getAll: async (params?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }) => {
    const response = await api.get('/detections/unregistered', { params });
    return response.data;
  },
  getOne: async (id: string) => {
    const response = await api.get(`/detections/unregistered/${id}`);
    return response.data;
  },
  updateStatus: async (id: string, status: string, notes?: string) => {
    const response = await api.patch(`/detections/unregistered/${id}`, {
      status,
      notes,
    });
    return response.data;
  },
};

