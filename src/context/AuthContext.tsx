'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Profile } from '@/lib/types';
import { MOCK_USERS } from '@/lib/mock-data';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

type AuthContextType = {
  user: Profile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ error?: string; needsVerification?: boolean }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  isDemo: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const isDemo = !isSupabaseConfigured;

  useEffect(() => {
    if (isDemo) {
      const savedUser = localStorage.getItem('demo_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
      setLoading(false);
      return;
    }

    let mounted = true;

    const handleProfile = async (session: any) => {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (error && error.code === 'PGRST116') {
           const fallbackProfile = {
             id: session.user.id,
             name: session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Utilisateur',
             email: session.user.email,
           };
           await supabase.from('profiles').insert(fallbackProfile);
           if (mounted) setUser(fallbackProfile as any);
        } else if (data && mounted) {
           setUser(data);
        }
      } catch (err) {
        console.error("Erreur lors de la récupération du profil", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    // 1. Check initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
         console.error("Session error", error);
         if (mounted) setLoading(false);
      } else if (session) {
         handleProfile(session);
      } else {
         if (mounted) {
           setUser(null);
           setLoading(false);
         }
      }
    });

    // 2. Listen for auth changes (Login, Logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
         if (mounted) {
           setUser(null);
           setLoading(false);
         }
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
         if (session) await handleProfile(session);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isDemo]);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    if (isDemo) {
      const found = MOCK_USERS.find(u => u.email === email);
      if (found) {
        setUser(found);
        localStorage.setItem('demo_user', JSON.stringify(found));
        return {};
      }
      setUser(MOCK_USERS[0]);
      localStorage.setItem('demo_user', JSON.stringify(MOCK_USERS[0]));
      return {};
    }

    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setLoading(false);
        return { error: error.message };
      }
      return {};
    } catch (err: any) {
      setLoading(false);
      return { error: err?.message || 'Erreur réseau' };
    }
  };

  const register = async (email: string, password: string, name: string): Promise<{ error?: string; needsVerification?: boolean }> => {
    if (isDemo) {
      const newUser: Profile = {
        id: String(Date.now()),
        name,
        email,
        created_at: new Date().toISOString(),
      };
      setUser(newUser);
      localStorage.setItem('demo_user', JSON.stringify(newUser));
      return {};
    }

    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) return { error: error.message };

    // If email confirmation is enabled, user won't be auto-confirmed
    if (data.user && !data.session) {
      return { needsVerification: true };
    }

    return {};
  };

  const resetPassword = async (email: string): Promise<{ error?: string }> => {
    if (isDemo) return {};
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) return { error: error.message };
    return {};
  };

  const updatePassword = async (newPassword: string): Promise<{ error?: string }> => {
    if (isDemo) return {};
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    return {};
  };

  const logout = async () => {
    if (isDemo) {
      setUser(null);
      localStorage.removeItem('demo_user');
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, resetPassword, updatePassword, isDemo }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
