import { createContext, useContext, useEffect, useState } from 'react';
import { store } from '../services/store';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => store.getCurrentUser());

  useEffect(() => {
    const sync = () => setUser(store.getCurrentUser());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const login = (creds) => {
    const loggedIn = store.login(creds);
    setUser(loggedIn);
    return loggedIn;
  };

  const register = (payload) => {
    const created = store.register(payload);
    setUser(created);
    return created;
  };

  const logout = () => {
    store.logout();
    setUser(null);
  };

  const toggleWishlist = (showId) => {
    if (!user) throw new Error('Please log in first');
    const res = store.toggleWishlist(user.id, showId);
    setUser((prev) => (prev ? { ...prev, wishlist: res.wishlist } : prev));
    return res.wishlisted;
  };

  const isWishlisted = (showId) => Boolean(user?.wishlist?.includes(showId));

  return (
    <AuthContext.Provider value={{ user, login, register, logout, toggleWishlist, isWishlisted }}>
      {children}
    </AuthContext.Provider>
  );
}
