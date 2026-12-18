import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  fetchUserProfile,
  verifyAdminStatus,
  logoutUser,
  completeGoogleRedirectLogin
} from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (firebaseUser = auth.currentUser) => {
    if (!firebaseUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }
    try {
      const [userProf, adminFlag] = await Promise.all([
        fetchUserProfile(firebaseUser.uid),
        verifyAdminStatus(firebaseUser)
      ]);
      setProfile(userProf);
      setIsAdmin(adminFlag);
    } catch {
      setProfile(null);
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }
    completeGoogleRedirectLogin();
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await refreshProfile(firebaseUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [refreshProfile]);

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        refreshProfile,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
