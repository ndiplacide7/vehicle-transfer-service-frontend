import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9009/api/v1';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

export default api;