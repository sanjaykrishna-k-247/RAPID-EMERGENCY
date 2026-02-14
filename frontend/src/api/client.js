import axios from 'axios';
import { API_BASE } from '../utils/constants';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
});

export const fetchSampleCalls = () => api.get('/api/sample-calls');
export const fetchCalls = () => api.get('/api/calls');
export const fetchCall = (id) => api.get(`/api/calls/${id}`);
export const createCall = (data) => api.post('/api/calls', data);
export const analyzeTriage = (data) => api.post('/api/triage/analyze', data);
export const fetchTriage = (callId) => api.get(`/api/triage/${callId}`);
export const fetchRouting = (callId) => api.get(`/api/route/${callId}`);
export const overrideRouting = (routingId, data) => api.put(`/api/route/${routingId}/override`, data);
export const dispatchRouting = (routingId) => api.put(`/api/route/${routingId}/dispatch`);
export const checkHealth = () => api.get('/health');
export const checkOllama = () => api.get('/api/ollama-status');
export const deleteCall = (id) => api.delete(`/api/calls/${id}`);

export default api;
