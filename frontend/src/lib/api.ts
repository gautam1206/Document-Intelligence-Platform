import axios from 'axios';
import { toast } from 'react-hot-toast';

const apiHost = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${apiHost}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window === 'undefined') {
    return config;
  }

  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }

    toast.error(error.response?.data?.error || 'Something went wrong');
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data: { email: string; password: string; name?: string }) => api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
};

export const documentAPI = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list: () => api.get('/documents'),
  get: (id: string) => api.get(`/documents/${id}`),
  delete: (id: string) => api.delete(`/documents/${id}`),
};

export const chatAPI = {
  create: (data: { title?: string; documentIds?: string[] }) => api.post('/chats', data),
  list: () => api.get('/chats'),
  sendMessage: (chatId: string, data: { question: string; documentIds?: string[] }) =>
    api.post(`/chats/${chatId}/message`, data),
};

export default api;
