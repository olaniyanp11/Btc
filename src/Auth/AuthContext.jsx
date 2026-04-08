"use client";

import { createContext, useState, useContext, useEffect } from "react";
import { userService } from "../api/userService";
import { adminService } from "../api/adminService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const login = (userData) => {
    setUser(userData);
  };
  const logout = () => {
    setUser(null);
  };

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      try {
        // Try user session first
        const session = await userService.checkSession();
        let sessionUser = session?.data?.user || session?.data;
        
        if (session?.success && sessionUser) {
          if (isMounted) setUser(sessionUser);
        } else {
          // If user session fails, try admin session
          const adminSession = await adminService.checkSession();
          let adminUser = adminSession?.data?.user || adminSession?.data?.admin || adminSession?.data;
          
          if (adminSession?.success && adminUser) {
            if (isMounted) setUser({ ...adminUser, role: adminUser.role || 'admin' });
          } else {
            if (isMounted) setUser(null);
          }
        }
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setInitializing(false);
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, setUser, initializing }}>
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth=()=> useContext(AuthContext)