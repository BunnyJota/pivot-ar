import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp } from '@react-native-firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithCredential,
  signOut as firebaseSignOut,
} from '@react-native-firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { GOOGLE_WEB_CLIENT_ID, isFirebaseReady } from './firebase';
import type { User, UserRole } from './schema';

/**
 * Sesion de Pivot. Envuelve Firebase Auth pero no lo expone: las pantallas solo
 * ven lo que necesitan, y el modo local de desarrollo es indistinguible para
 * ellas salvo por la bandera `isLocal`.
 */
export type Session = {
  uid: string;
  displayName: string;
  email: string | null;
  photoURL: string | null;
  /** null hasta que el usuario elige rol en el primer arranque. */
  role: UserRole | null;
  /**
   * true cuando no hay Firebase configurado y la sesion vive solo en este
   * dispositivo. La UI debe decirlo, no esconderlo.
   */
  isLocal: boolean;
};

type AuthState = {
  session: Session | null;
  /** true mientras se resuelve la sesion inicial: no navegar hasta que baje. */
  loading: boolean;
  /** Mensaje de error del ultimo intento de entrada, ya en lenguaje de producto. */
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  continueLocally: () => Promise<void>;
  setRole: (role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
};

const LOCAL_SESSION_KEY = 'pivot.local-session';

const AuthContext = createContext<AuthState | null>(null);

function mapFirebaseUser(
  user: { uid: string; displayName: string | null; email: string | null; photoURL: string | null },
  role: UserRole | null
): Session {
  const googlePhoto = GoogleSignin.getCurrentUser()?.user.photo ?? null;
  return {
    uid: user.uid,
    displayName: user.displayName ?? 'No name',
    email: user.email,
    photoURL: user.photoURL ?? googlePhoto,
    role,
    isLocal: false,
  };
}

/** Crea el documento de usuario en el primer login y devuelve el rol guardado. */
async function syncUserDoc(session: Omit<Session, 'role'>): Promise<UserRole | null> {
  const reference = doc(getFirestore(getApp()), 'users', session.uid);
  const snapshot = await getDoc(reference);

  if (!snapshot.exists()) {
    const record: Omit<User, 'role'> & { role: UserRole | null } = {
      displayName: session.displayName,
      email: session.email ?? '',
      // El rol se pregunta aparte: adivinarlo aqui condiciona la Etapa 3.
      role: null,
      schoolId: null,
      arcoreConsent: null,
      createdAt: Date.now(),
    };
    await setDoc(reference, record);
    return null;
  }

  return (snapshot.data()?.role as UserRole | undefined) ?? null;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Restaura la sesion: Firebase si esta configurado, AsyncStorage si no.
  useEffect(() => {
    if (!isFirebaseReady()) {
      AsyncStorage.getItem(LOCAL_SESSION_KEY)
        .then((raw) => setSession(raw ? (JSON.parse(raw) as Session) : null))
        .finally(() => setLoading(false));
      return;
    }

    if (GOOGLE_WEB_CLIENT_ID) {
      GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
    }

    return onAuthStateChanged(getAuth(getApp()), async (user) => {
      if (!user) {
        setSession(null);
        setLoading(false);
        return;
      }
      const base = mapFirebaseUser(user, null);
      try {
        const role = await syncUserDoc(base);
        setSession({ ...base, role });
      } catch {
        // Sin el documento de usuario la sesion sigue siendo valida; solo se
        // pierde el rol, que se vuelve a preguntar.
        setSession(base);
      }
      setLoading(false);
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);

    if (!isFirebaseReady()) {
      setError(
        'Este build no tiene Firebase configurado. Falta google-services.json en la raiz del proyecto (ver docs/SETUP.md).'
      );
      return;
    }
    if (!GOOGLE_WEB_CLIENT_ID) {
      setError(
        'Falta la variable EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID con el ID de cliente web de OAuth (ver docs/SETUP.md).'
      );
      return;
    }

    try {
      await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();
      if (result.type !== 'success') {
        // Cancelar no es un error: no se dice nada y se deja la pantalla igual.
        return;
      }
      const idToken = result.data.idToken;
      if (!idToken) {
        setError('Google no devolvio un token de identidad. Intenta de nuevo.');
        return;
      }
      await signInWithCredential(getAuth(getApp()), GoogleAuthProvider.credential(idToken));
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo entrar con Google.');
    }
  }, []);

  /**
   * Salida para trabajar sin backend: crea una sesion local en el dispositivo.
   * No es un login falso, y la UI lo marca como tal.
   */
  const continueLocally = useCallback(async () => {
    const local: Session = {
      uid: `local-${Math.random().toString(36).slice(2, 10)}`,
      displayName: 'Local',
      email: null,
      photoURL: null,
      role: 'teacher',
      isLocal: true,
    };
    await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(local));
    setSession(local);
    setError(null);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const setRole = useCallback(
    async (role: UserRole) => {
      if (!session) {
        return;
      }
      const next = { ...session, role };
      setSession(next);

      if (session.isLocal) {
        await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(next));
        return;
      }
      await updateDoc(doc(getFirestore(getApp()), 'users', session.uid), { role });
    },
    [session]
  );

  const signOut = useCallback(async () => {
    setError(null);
    if (session?.isLocal || !isFirebaseReady()) {
      await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
      setSession(null);
      return;
    }
    // Sin cerrar tambien en Google, el siguiente login reusa la cuenta sin
    // preguntar, que en un telefono compartido de aula es un problema.
    await GoogleSignin.signOut().catch(() => undefined);
    await firebaseSignOut(getAuth(getApp()));
  }, [session]);

  const value = useMemo(
    () => ({ session, loading, error, signInWithGoogle, continueLocally, setRole, signOut }),
    [session, loading, error, signInWithGoogle, continueLocally, setRole, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Quien puede subir modelos al catalogo. La lista de correos autorizados llega por
 * entorno, no hardcodeada: cambiarla no debe implicar recompilar la logica.
 *
 * Sin Firebase no hay catalogo compartido que proteger, asi que una sesion local
 * puede abrir el panel para probar el flujo. La puerta real son las reglas de
 * Storage y Firestore en el servidor; esto solo decide que se ensena.
 */
export function canManageCatalog(session: Session | null): boolean {
  if (!session) {
    return false;
  }
  if (session.isLocal) {
    return true;
  }
  const configured: string = process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? '';
  const allowed = configured
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

  return Boolean(session.email && allowed.includes(session.email.toLowerCase()));
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider />.');
  }
  return context;
}
