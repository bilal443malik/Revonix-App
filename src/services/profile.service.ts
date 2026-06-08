import { parseJsonResponse } from "@/lib/http"
import type { AuthUser } from "@/services/auth.service"

export type ProfileUpdateInput = {
  full_name: string
}

class ProfileService {
  async getProfile() {
    return parseJsonResponse<AuthUser>(
      await fetch("/api/profile", {
        method: "GET",
        cache: "no-store",
      })
    )
  }

  async updateProfile(payload: ProfileUpdateInput) {
    return parseJsonResponse<AuthUser>(
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
    )
  }

  async uploadAvatar(file: File) {
    const formData = new FormData()
    formData.append("file", file)
    return parseJsonResponse<AuthUser>(
      await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      })
    )
  }
}

export const profileService = new ProfileService()
