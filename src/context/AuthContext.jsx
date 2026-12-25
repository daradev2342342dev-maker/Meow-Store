import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('daratopup_user');
    if (saved && localStorage.getItem('daratopup_token')) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('daratopup_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sync = event => {
      if (event.type === 'storage' && event.key && event.key !== 'daratopup_token') return;
      const current = localStorage.getItem('daratopup_token');
      setUser(null);
      setLoading(Boolean(current));
      setToken(current);
    };
    window.addEventListener('storage', sync);
    window.addEventListener('store-session-ended', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('store-session-ended', sync);
    };
  }, []);

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          if (res.data?.data?.user && localStorage.getItem('daratopup_token') === token) {
            setUser(res.data.data.user);
            localStorage.setItem('daratopup_user', JSON.stringify(res.data.data.user));
          }
        })
        .catch(error => {
          if ([401, 403].includes(error.response?.status) && localStorage.getItem('daratopup_token') === token) {
            setUser(null);
            setToken(null);
            setLoading(false);
            localStorage.removeItem('daratopup_user');
            localStorage.removeItem('daratopup_token');
          }
        })
        .finally(() => {
          if (localStorage.getItem('daratopup_token') === token) setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  const setSession = (loggedUser, authToken) => {
    if (!loggedUser?.id || !authToken) throw new Error('Sign-in did not return a store session.');
    setUser(loggedUser);
    setToken(authToken);
    localStorage.setItem('daratopup_token', authToken);
    localStorage.setItem('daratopup_user', JSON.stringify(loggedUser));
  };

  const login = async (emailOrUsername, password) => {
    const res = await api.post('/auth/login', {
      email: emailOrUsername,
      username: emailOrUsername,
      password
    });
    let data = res.data.data;
    if (data.requires2fa) {
      const code = window.prompt('Enter your six-digit authenticator code');
      if (!code) throw new Error('Verification cancelled');
      const verified = await api.post('/auth/2fa/validate', { tempToken: data.tempToken, code: code.trim() });
      data = verified.data.data;
    }
    const { user: loggedUser, token: authToken } = data;
    setSession(loggedUser, authToken);
    return loggedUser;
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    const { user: registeredUser, token: authToken } = res.data.data;
    setSession(registeredUser, authToken);
    return registeredUser;
  };

  const googleLogin = async (googleData) => {
    const res = await api.post('/auth/google', googleData);
    let data = res.data.data;
    if (data.requires2fa) {
      const code = window.prompt('Enter your six-digit authenticator code');
      if (!code) throw new Error('Verification cancelled');
      data = (await api.post('/auth/2fa/validate', { tempToken:data.tempToken, code:code.trim() })).data.data;
    }
    const { user: gUser, token: authToken } = data;
    setSession(gUser, authToken);
    return gUser;
  };

  const telegramLogin = async (telegramAuthData) => {
    const res = await api.post('/auth/telegram/login', telegramAuthData);
    const { user: tgUser, token: authToken } = res.data.data;
    setSession(tgUser, authToken);
    return tgUser;
  };

  const telegramSendOtp = async (identifier) => {
    const res = await api.post('/auth/telegram/send-otp', { identifier });
    return res.data;
  };

  const telegramVerifyOtp = async (sessionId, otp) => {
    const res = await api.post('/auth/telegram/verify-otp', { sessionId, otp });
    const { user: verifiedUser, token: authToken } = res.data.data;
    setSession(verifiedUser, authToken);
    return verifiedUser;
  };

  const telegramDirectAuth = async (telegramUsername, telegramId) => {
    const res = await api.post('/auth/telegram/direct-auth', { telegramUsername, telegramId });
    const { user: tgUser, token: authToken } = res.data.data;
    setSession(tgUser, authToken);
    return tgUser;
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.data?.user && localStorage.getItem('daratopup_token') === token) {
        setUser(res.data.data.user);
        localStorage.setItem('daratopup_user', JSON.stringify(res.data.data.user));
        return res.data.data.user;
      }
    } catch (e) {
      // ignore
    }
    return null;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('daratopup_token');
    localStorage.removeItem('daratopup_user');
  };

  const isAdmin = token && user && (user.role === 'admin' || user.role === 'super_admin' || user.role === 'staff');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user && !!token,
        isAdmin,
        login,
        register,
        googleLogin,
        telegramLogin,
        telegramSendOtp,
        telegramVerifyOtp,
        telegramDirectAuth,
        setSession,
        refreshUser,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
