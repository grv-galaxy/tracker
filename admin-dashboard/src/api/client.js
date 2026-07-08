import axios from 'axios';

const client = axios.create({
  // Use the env variable in production, fallback to Vite proxy in dev
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
});

// Interceptor to attach access token to every request
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token'); // Temporary until Context loads it into memory
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Note: In a production app, you'd add a response interceptor here to handle 401s 
// and trigger a refresh token call automatically, but we'll manage that in the AuthContext for simplicity.

export default client;
