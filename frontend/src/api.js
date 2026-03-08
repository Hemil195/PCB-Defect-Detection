import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiService = {
  // Health check
  checkHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // Get available classes
  getClasses: async () => {
    const response = await api.get('/classes');
    return response.data;
  },

  // Detect defects in single image
  detectDefects: async (file, confidence = 0.5) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/detect', formData, {
      params: { confidence },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Batch detection (multiple images)
  batchDetect: async (files, confidence = 0.5) => {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await api.post('/batch-detect', formData, {
      params: { confidence },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

export default api;
