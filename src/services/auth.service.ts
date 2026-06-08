import { parseJsonResponse } from "@/lib/http"

export type AuthUser = {
  id: string
  email: string
  full_name: string | null
  profile_image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export type AuthResponse = {
  user: AuthUser
  access_token: string
  token_type: "bearer"
}

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = LoginInput & {
  full_name: string
}

export type LogoutResponse = {
  detail: string
}

class AuthService {
  async register(payload: RegisterInput) {
    return parseJsonResponse<AuthResponse>(
      await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async login(payload: LoginInput) {
    return parseJsonResponse<AuthResponse>(
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async logout() {
    return parseJsonResponse<LogoutResponse>(
      await fetch("/api/auth/logout", {
        method: "POST",
      })
    )
  }

  async getCurrentUser() {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      cache: "no-store",
    })
    return parseJsonResponse<AuthUser>(response)
  }
}

export const authService = new AuthService()
