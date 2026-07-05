import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient from '../services/apiClient';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [teacher, setTeacher] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  useEffect(() => {
    if (teacher?.settings?.theme) {
      setTheme(teacher.settings.theme);
    }
  }, [teacher, setTheme]);

  useEffect(() => {
    if (accessToken) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    } else {
      delete apiClient.defaults.headers.common['Authorization'];
    }
  }, [accessToken]);

  const attemptRefresh = useCallback(async () => {
    try {
      const { data } = await apiClient.post('/auth/refresh');
      setAccessToken(data.data.accessToken);
      setTeacher(data.data.teacher);
    } catch {
      setAccessToken(null);
      setTeacher(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { attemptRefresh(); }, [attemptRefresh]);

  const login = async (credentials) => {
    const { data } = await apiClient.post('/auth/login', credentials);
    setAccessToken(data.data.accessToken);
    setTeacher(data.data.teacher);
    return data.data.teacher;
  };

  const signup = async (payload) => {
    await apiClient.post('/auth/signup', payload);
  };

  const logout = async () => {
    try {
      await apiClient.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${accessToken}` } });
    } catch {}
    setAccessToken(null);
    setTeacher(null);
  };

  const refreshProfile = useCallback(async () => {
    const { data } = await apiClient.get('/teachers/me');
    setTeacher(data.data);
  }, []);

  return (
    <AuthContext.Provider value={{ teacher, accessToken, loading, login, signup, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);