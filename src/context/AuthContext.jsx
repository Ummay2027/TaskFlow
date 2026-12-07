import { createContext, useContext, useEffect, useState } from "react";

import {
    getToken,
    getUser,
    removeToken,
    saveToken,
    saveUser,
} from "../services/tokenStorage";

const AuthContext = createContext(null);

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore and validate the saved session
  useEffect(() => {
    async function restoreSession() {
      try {
        const [savedToken, savedUser] = await Promise.all([
          getToken(),
          getUser(),
        ]);

        if (!savedToken || !savedUser) {
          await removeToken();
          return;
        }

        const response = await fetch(`${API_URL}/api/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.user) {
          await removeToken();
          return;
        }

        await saveUser(data.user);

        setToken(savedToken);
        setUser(data.user);
      } catch (error) {
        console.error("Session restoration failed:", error);
        await removeToken();
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, []);

  // Save the session after successful login or registration
  async function login(token, user) {
    await Promise.all([saveToken(token), saveUser(user)]);

    setToken(token);
    setUser(user);
  }

  // Clear the session during logout
  async function logout() {
    await removeToken();

    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
