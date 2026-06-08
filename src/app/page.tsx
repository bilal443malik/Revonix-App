import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { AUTH_COOKIE_NAME } from "@/lib/auth-cookie"

export default async function HomePage() {
  const cookieStore = await cookies()
  const session = cookieStore.get(AUTH_COOKIE_NAME)?.value
  redirect(session ? "/app" : "/login")
}
