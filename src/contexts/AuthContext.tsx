import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isTechnicalMode: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  unlockTechnicalMode: (password: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isTechnicalMode, setIsTechnicalMode] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Fetch or create profile
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            name: user.displayName || 'Usuário',
            role: 'admin', // Defaulting to admin for the first version
          };
          await setDoc(doc(db, 'users', user.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
        setIsTechnicalMode(false);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = async () => {
    await signOut(auth);
    setIsTechnicalMode(false);
  };

  const unlockTechnicalMode = async (password: string) => {
    try {
      const configDoc = await getDoc(doc(db, 'system_config', 'main'));
      if (configDoc.exists()) {
        const correctPassword = configDoc.data().technicalPassword;
        if (password === correctPassword) {
          setIsTechnicalMode(true);
          return true;
        }
      }
    } catch (error) {
      console.error('Error unlocking technical mode:', error);
    }
    return false;
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, isTechnicalMode, login, logout, unlockTechnicalMode }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
