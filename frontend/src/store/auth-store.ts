import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { User, AuthResponse } from "@/types"
interface AuthState {
  user: User | null; accessToken: string | null; isAuthenticated: boolean
  setAuth: (auth: AuthResponse) => void; setUser: (user: User) => void; logout: () => void
}
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null, accessToken: null, isAuthenticated: false,
      setAuth: (auth) => {
        localStorage.setItem("access_token", auth.accessToken)
        localStorage.setItem("refresh_token", auth.refreshToken)
        set({ accessToken: auth.accessToken, isAuthenticated: true, user: { id: auth.userId, email: auth.email, fullName: auth.fullName, role: auth.role, timezone: "UTC", isActive: true, createdAt: new Date().toISOString() } })
      },
      setUser: (user) => set({ user }),
      logout: () => { localStorage.removeItem("access_token"); localStorage.removeItem("refresh_token"); set({ user: null, accessToken: null, isAuthenticated: false }) },
    }),
    { name: "pms-auth", partialize: s => ({ accessToken: s.accessToken, isAuthenticated: s.isAuthenticated, user: s.user }) }
  )
)
