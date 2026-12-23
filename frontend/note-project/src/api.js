import axios from 'axios';

// Set VITE_API_URL to the backend address when building for production.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 60000,
});

export const errorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Please try again.';
