import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { UserRole } from './schema';

export type Session = {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  role: UserRole | null;
  isLocal: boolean;
};

type AuthState = {
  session: Session | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  continueLocally: () => Promise<void>;
  setRole: (role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
};

const LOCAL_SESSION_KEY = 'pivot.local-session';

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LOCAL_SESSION_KEY)
      .then((raw) => setSession(raw ? (JSON.parse(raw) as Session) : null))
      .finally(() => setLoading(false));
  }, []);

  const continueLocally = useCallback(async () => {
    const local: Session = {
      uid: `local-${Math.random().toString(36).slice(2, 10)}`,
      displayName: 'Basic',
      email: null,
      photoURL: null,
      role: 'teacher',
      isLocal: true,
    };
    await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(local));
    setSession(local);
    setError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await continueLocally();
  }, [continueLocally]);

  const setRole = useCallback(
    async (role: UserRole) => {
      if (!session) {
        return;
      }
      const next = { ...session, role };
      setSession(next);
      await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(next));
    },
    [session]
  );

  const signOut = useCallback(async () => {
    await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
    setSession(null);
    setError(null);
  }, []);

  const value = useMemo(
    () => ({ session, loading, error, signInWithGoogle, continueLocally, setRole, signOut }),
    [session, loading, error, signInWithGoogle, continueLocally, setRole, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function canManageCatalog(session: Session | null): boolean {
  return Boolean(session);
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider />.');
  }
  return context;
}
