import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth.store';

const API_BASE_URL = '/api';

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            useAuthStore.getState().logout();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authApi = {
    login: async (email: string, password: string) => {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);

        const response = await api.post('/auth/login', formData, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });
        return response.data;
    },

    register: async (email: string, password: string) => {
        const response = await api.post('/auth/register', { email, password });
        return response.data;
    },
};

// Clients API
export const clientsApi = {
    list: async () => {
        const response = await api.get('/clients');
        return response.data;
    },

    get: async (id: number) => {
        const response = await api.get(`/clients/${id}`);
        return response.data;
    },

    create: async (name: string) => {
        const response = await api.post('/clients', { name });
        return response.data;
    },

    update: async (id: number, name: string) => {
        const response = await api.patch(`/clients/${id}`, { name });
        return response.data;
    },

    delete: async (id: number) => {
        await api.delete(`/clients/${id}`);
    },
};

// Uploads API
export const uploadsApi = {
    list: async (params?: { client_id?: number; page?: number; page_size?: number }) => {
        const response = await api.get('/uploads', { params });
        return response.data;
    },

    get: async (id: number) => {
        const response = await api.get(`/uploads/${id}`);
        return response.data;
    },

    upload: async (clientId: number, file: File) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post(`/uploads?client_id=${clientId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    delete: async (id: number) => {
        await api.delete(`/uploads/${id}`);
    },
};
