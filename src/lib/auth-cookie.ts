import { AUTH_COOKIE_NAME } from "@/lib/auth-constants"

export { AUTH_COOKIE_NAME }

export function getTokenMaxAge(token: string) {
  try {
    const payload = token.split(".")[1]
    if (!payload) {
      return 60 * 60
    }
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      exp?: number
    }
    if (typeof decoded.exp === "number") {
      const remaining = decoded.exp - Math.floor(Date.now() / 1000)
      return Math.max(remaining, 60)
    }
  } catch {
    return 60 * 60
  }

  return 60 * 60
}

export function getSessionCookieOptions(token: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: getTokenMaxAge(token),
  }
}
