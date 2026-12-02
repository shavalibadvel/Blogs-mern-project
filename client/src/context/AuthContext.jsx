import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { googleAuth, loginUser, normalizeUser, registerUser } from '../api.js';

const AuthContext = createContext(null);

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

const extractToken = (data) => data?.token || data?.accessToken || data?.jwt || null;

export function AuthProvider({ children }) {
  // Auth lives in localStorage so a page reload (or Cypress' cy.session) keeps the login,
  // and clearing localStorage logs the user out.
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => readJSON('user'));

  const updateUser = useCallback((patch) => {
    const next = { ...(readJSON('user') || {}), ...patch };
    localStorage.setItem('user', JSON.stringify(next));
    setUser(next);
  }, []);

  const completeAuth = useCallback((data) => {
    const newToken = extractToken(data);
    if (!newToken) throw new Error('Authentication failed: the server did not return a token.');
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(normalizeUser(data.user || data.data || data)));
    setToken(newToken);
    setUser(readJSON('user'));
  }, []);

  const login = useCallback(
    async (email, password) => completeAuth(await loginUser({ email, password })),
    [completeAuth]
  );

  const signup = useCallback(
    async (values) => {
      const data = await registerUser(values);
      if (extractToken(data)) completeAuth(data);
      else await login(values.email, values.password); // register didn't return a token
    },
    [completeAuth, login]
  );

  const googleLogin = useCallback(async () => {
    const { signInWithGoogle } = await import('../firebase.js');
    const idToken = await signInWithGoogle();
    completeAuth(await googleAuth(idToken));
  }, [completeAuth]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === 'admin',
      login,
      signup,
      googleLogin,
      logout,
      updateUser,
    }),
    [token, user, login, signup, googleLogin, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
