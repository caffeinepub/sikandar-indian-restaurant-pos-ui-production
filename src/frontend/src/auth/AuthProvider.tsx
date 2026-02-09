import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useActor } from '../hooks/useActor';
import { UserProfile } from '../backend';
import { useQueryClient } from '@tanstack/react-query';

interface AuthContextType {
  isAuthenticated: boolean;
  userProfile: UserProfile | null;
  login: (profile: UserProfile) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const stored = sessionStorage.getItem('pos_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setIsAuthenticated(true);
        setUserProfile(parsed);
      } catch (e) {
        sessionStorage.removeItem('pos_auth');
      }
    }
  }, []);

  const login = (profile: UserProfile) => {
    setIsAuthenticated(true);
    setUserProfile(profile);
    sessionStorage.setItem('pos_auth', JSON.stringify(profile));
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUserProfile(null);
    sessionStorage.removeItem('pos_auth');
    queryClient.clear();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userProfile, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
