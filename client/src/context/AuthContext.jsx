import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('finwise_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('finwise_user');
    const token = localStorage.getItem('finwise_token');
    if (stored && token) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('finwise_token', data.token);
      localStorage.setItem('finwise_user', JSON.stringify(data));
      setUser(data);
      toast.success(`Welcome back, ${data.name}!`);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
      throw err;
    }
  };

  const register = async (name, email, password) => {
    try {
      const { data } = await API.post('/auth/register', { name, email, password });
      localStorage.setItem('finwise_token', data.token);
      localStorage.setItem('finwise_user', JSON.stringify(data));
      setUser(data);
      toast.success(`Account created! Welcome, ${data.name}!`);
      return data;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('finwise_token');
    localStorage.removeItem('finwise_user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (profileData) => {
    try {
      const { data } = await API.put('/user/profile', profileData);
      const updated = { ...user, financialProfile: data.financialProfile };
      setUser(updated);
      localStorage.setItem('finwise_user', JSON.stringify(updated));
      return data;
    } catch (err) {
      toast.error('Failed to update profile');
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, loading, API }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { API };
