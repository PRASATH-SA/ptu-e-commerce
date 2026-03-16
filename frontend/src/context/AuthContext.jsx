import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const tokenKey = 'college_marketplace_token';
const userKey = 'college_marketplace_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(tokenKey);
    const saved = localStorage.getItem(userKey);
    if (token && saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (_) {
        localStorage.removeItem(tokenKey);
        localStorage.removeItem(userKey);
      }
    }
    setLoading(false);
  }, []);

  const login = (data) => {
    localStorage.setItem(tokenKey, data.token);
    const u = { _id: data._id, name: data.name, email: data.email, role: data.role };
    localStorage.setItem(userKey, JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem(tokenKey);
    localStorage.removeItem(userKey);
    setUser(null);
  };

  const getToken = () => localStorage.getItem(tokenKey);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
