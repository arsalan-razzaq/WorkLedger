import { createContext, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";
import { initializeSeedData } from "../services/seedService";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      await initializeSeedData();
      setCurrentUser(await authService.getCurrentUser());
      setLoading(false);
    })();
  }, []);
  const login = async (email, password) => {
    const user = await authService.login(email, password);
    setCurrentUser(user);
    return user;
  };
  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
  };
  return <AuthContext.Provider value={{ currentUser, loading, login, logout, isAdmin: currentUser?.role === "admin" }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
