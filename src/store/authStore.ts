"use client";

import { create } from "zustand";
import { User } from "firebase/auth";

interface AuthState {
  user: User | null;
  loading: boolean;
  guestMode: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  loginAsGuest: () => void;
  logoutGuest: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  guestMode: false,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  loginAsGuest: () => set({ guestMode: true, loading: false, user: null }),
  logoutGuest: () => set({ guestMode: false, loading: false, user: null }),
}));
