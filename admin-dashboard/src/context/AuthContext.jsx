import { createContext, useContext, useState, useEffect } from 'react';
import client from '../api/client';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load token on startup via refresh endpoint
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await client.post('/admin/refresh');
        if (res.data.success && res.data.accessToken) {
          setToken(res.data.accessToken);
          // Set for axios interceptor
          localStorage.setItem('access_token', res.data.accessToken); 
        }
      } catch (err) {
        // Not logged in or refresh failed
        setToken(null);
        localStorage.removeItem('access_token');
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  const login = async (username, password) => {
    const res = await client.post('/admin/login', { username, password });
    if (res.data.success) {
      setToken(res.data.accessToken);
      localStorage.setItem('access_token', res.data.accessToken);
      return true;
    }
    return false;
  };

  const logout = async () => {
    try {
      await client.post('/admin/logout');
    } finally {
      setToken(null);
      localStorage.removeItem('access_token');
    }
  };

  return (
    <AuthContext.Provider value={{ token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
