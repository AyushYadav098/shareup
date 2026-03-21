import { createContext, useContext, useState, useEffect } from 'react';
import axios from '../axiosConfig';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]   = useState(null);
  const [token, setToken] = useState(localStorage.getItem('shareup_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const { data } = await axios.get('/api/auth/me');
      setUser(data);
    } catch { logout(); }
    finally { setLoading(false); }
  };

  const login = (tokenData, userData) => {
    localStorage.setItem('shareup_token', tokenData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${tokenData}`;
    setToken(tokenData);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('shareup_token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const updateUser = (userData) => setUser(userData);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
