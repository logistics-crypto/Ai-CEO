import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { supabase, isSupabaseConfigured } from "../api/supabase";
import type { UserProfile, UserRole } from "../types/domain";

type AuthContextValue = {
  loading: boolean;
  session: Session | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  startMockSession: (role: UserRole) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const mockProfiles: Record<UserRole, UserProfile> = {
  ceo: {
    id: "mock-ceo",
    email: "ceo@example.com",
    fullName: "Demo CEO",
    role: "ceo",
  },
  pm: {
    id: "mock-pm",
    email: "pm@example.com",
    fullName: "Demo PM",
    role: "pm",
  },
};

export function AuthProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return;
      }

      setSession(data.session);

      if (data.session) {
        setProfile({
          id: data.session.user.id,
          email: data.session.user.email ?? "unknown@example.com",
          fullName: data.session.user.user_metadata.full_name ?? "Signed-in user",
          role: (data.session.user.user_metadata.role as UserRole) ?? "pm",
        });
      }

      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) {
        setProfile(null);
        return;
      }

      setProfile({
        id: nextSession.user.id,
        email: nextSession.user.email ?? "unknown@example.com",
        fullName: nextSession.user.user_metadata.full_name ?? "Signed-in user",
        role: (nextSession.user.user_metadata.role as UserRole) ?? "pm",
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      loading,
      session,
      profile,
      isAuthenticated: Boolean(session || profile),
      async signInWithPassword(email: string, password: string) {
        if (!isSupabaseConfigured) {
          throw new Error("Supabase is not configured yet. Use mock sign-in for scaffold preview.");
        }

        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          throw error;
        }
      },
      async signOut() {
        setProfile(null);
        const { error } = await supabase.auth.signOut();
        if (error) {
          throw error;
        }
      },
      startMockSession(role: UserRole) {
        setProfile(mockProfiles[role]);
        setSession(null);
        setLoading(false);
      },
    }),
    [loading, profile, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
