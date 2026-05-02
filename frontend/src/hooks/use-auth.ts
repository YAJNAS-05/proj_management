import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import toast from "react-hot-toast"
import { authApi, usersApi } from "@/api"
import { useAuthStore } from "@/store/auth-store"
export function useAuth() {
  const { user, isAuthenticated, setAuth, logout: storeLogout } = useAuthStore()
  const navigate = useNavigate(); const qc = useQueryClient()
  const { data: profile } = useQuery({ queryKey: ["me"], queryFn: usersApi.me, enabled: isAuthenticated, staleTime: 5 * 60_000 })
  const loginMutation = useMutation({ mutationFn: authApi.login, onSuccess: d => { setAuth(d); navigate("/dashboard"); toast.success("Welcome back!") }, onError: (e: any) => toast.error(e.response?.data?.message || "Login failed") })
  const registerMutation = useMutation({ mutationFn: authApi.register, onSuccess: d => { setAuth(d); navigate("/dashboard"); toast.success("Account created!") }, onError: (e: any) => toast.error(e.response?.data?.message || "Registration failed") })
  const logout = () => { storeLogout(); qc.clear(); navigate("/login") }
  return { user: profile || user, isAuthenticated, login: loginMutation.mutate, register: registerMutation.mutate, logout, isLoginPending: loginMutation.isPending, isRegisterPending: registerMutation.isPending }
}
