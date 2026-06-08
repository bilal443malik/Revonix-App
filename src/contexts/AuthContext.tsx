"use client"

import {
  createContext,
  useContext,
  type ReactNode,
} from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  authService,
  type AuthResponse,
  type AuthUser,
  type LoginInput,
  type RegisterInput,
} from "@/services/auth.service"

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (payload: LoginInput) => Promise<AuthResponse>
  register: (payload: RegisterInput) => Promise<AuthResponse>
  logout: () => Promise<void>
  refreshUser: () => Promise<AuthUser | null>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authService.getCurrentUser(),
    retry: false,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })

  const loginMutation = useMutation({
    mutationFn: (payload: LoginInput) => authService.login(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], data.user)
    },
  })

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterInput) => authService.register(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], data.user)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], null)
      queryClient.removeQueries({ queryKey: ["auth", "me"] })
    },
  })

  const value: AuthContextValue = {
    user: meQuery.data ?? null,
    loading:
      meQuery.isLoading ||
      loginMutation.isPending ||
      registerMutation.isPending ||
      logoutMutation.isPending,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: async () => {
      await logoutMutation.mutateAsync()
    },
    refreshUser: async () => {
      const result = await meQuery.refetch()
      return result.data ?? null
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.")
  }
  return context
}
