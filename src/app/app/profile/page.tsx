"use client"

import { useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Camera, CheckCircle2, Loader2, ShieldCheck, Upload } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/AuthContext"
import { profileService } from "@/services/profile.service"

function initials(name: string | null | undefined, email: string) {
  const source = name?.trim() || email
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value))
}

export default function ProfilePage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user, loading, refreshUser } = useAuth()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login")
    }
  }, [loading, router, user])

  const updateProfileMutation = useMutation({
    mutationFn: (fullName: string) => profileService.updateProfile({ full_name: fullName }),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData(["auth", "me"], updatedUser)
      await refreshUser()
      setStatusMessage("Profile updated.")
    },
  })

  const avatarMutation = useMutation({
    mutationFn: (file: File) => profileService.uploadAvatar(file),
    onSuccess: async (updatedUser) => {
      queryClient.setQueryData(["auth", "me"], updatedUser)
      await refreshUser()
      setStatusMessage("Profile image updated.")
    },
  })

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f4ed] px-6">
        <div className="w-full max-w-md rounded-lg border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1f4b43]">
            Revonix
          </p>
          <p className="mt-3 text-2xl font-semibold text-[#161616]">Loading profile.</p>
        </div>
      </main>
    )
  }

  const isSaving = updateProfileMutation.isPending || avatarMutation.isPending
  const error =
    updateProfileMutation.error instanceof Error
      ? updateProfileMutation.error.message
      : avatarMutation.error instanceof Error
        ? avatarMutation.error.message
        : null

  return (
    <main className="min-h-screen bg-[#f7f4ed] text-[#161616]">
      <header className="border-b border-[#ded8cc] bg-[#fbfaf6]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3 sm:px-8">
          <Link href="/app" className="flex items-center gap-3 text-sm font-medium text-[#1f4b43]">
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
          <span className="rounded-full border border-[#ded8cc] bg-white px-3 py-1 text-xs font-medium text-[#6f6a62]">
            Secure profile
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        <section className="border-b border-[#ded8cc] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#1f4b43]">
            Account
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal sm:text-4xl">
            Profile and identity
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#6f6a62]">
            Keep your personal details current. These profile details stay scoped to your
            authenticated Revonix workspace.
          </p>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[0.78fr_1.22fr]">
          <aside className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                {user.profile_image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.profile_image_url}
                    alt={`${user.full_name ?? user.email} profile`}
                    className="h-28 w-28 rounded-2xl border border-[#ded8cc] object-cover"
                  />
                ) : (
                  <div className="grid h-28 w-28 place-items-center rounded-2xl border border-[#ded8cc] bg-[#edf3ef] text-3xl font-semibold text-[#1f4b43]">
                    {initials(user.full_name, user.email)}
                  </div>
                )}
                <span className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full border border-[#ded8cc] bg-[#fbfaf6] text-[#1f4b43]">
                  <Camera className="h-4 w-4" />
                </span>
              </div>

              <h2 className="mt-5 text-xl font-semibold">{user.full_name ?? "Unnamed account"}</h2>
              <p className="mt-1 text-sm text-[#6f6a62]">{user.email}</p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) {
                    setStatusMessage(null)
                    avatarMutation.mutate(file)
                  }
                  event.currentTarget.value = ""
                }}
              />
              <Button
                type="button"
                className="mt-5 w-full"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSaving}
              >
                {avatarMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="mr-2 h-4 w-4" />
                )}
                Upload profile image
              </Button>
              <p className="mt-3 text-xs leading-5 text-[#8c857a]">
                JPG, PNG, and WebP are accepted. The browser never receives Cloudinary secrets.
              </p>
            </div>
          </aside>

          <div className="space-y-4">
            <form
              className="rounded-lg border border-[#ded8cc] bg-white p-5 shadow-sm"
              onSubmit={(event) => {
                event.preventDefault()
                const formData = new FormData(event.currentTarget)
                const fullName = String(formData.get("full_name") ?? "").trim()
                setStatusMessage(null)
                updateProfileMutation.mutate(fullName)
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">Personal details</h2>
                  <p className="mt-1 text-sm text-[#6f6a62]">
                    Your name appears throughout the authenticated workspace.
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-[#1f4b43]" />
              </div>

              <label className="mt-5 block text-sm font-medium" htmlFor="full_name">
                Full name
              </label>
              <input
                id="full_name"
                name="full_name"
                defaultValue={user.full_name ?? ""}
                className="mt-2 w-full rounded-md border border-[#ded8cc] bg-[#fbfaf6] px-3 py-2 text-sm outline-none transition focus:border-[#1f4b43] focus:bg-white"
                placeholder="Your full name"
                required
                minLength={2}
                maxLength={255}
              />

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-h-5 text-sm">
                  {statusMessage ? (
                    <span className="inline-flex items-center gap-2 text-[#1f4b43]">
                      <CheckCircle2 className="h-4 w-4" />
                      {statusMessage}
                    </span>
                  ) : error ? (
                    <span className="text-[#7a2f2f]">{error}</span>
                  ) : null}
                </div>
                <Button type="submit" disabled={isSaving}>
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Save changes
                </Button>
              </div>
            </form>

            <section className="rounded-lg border border-[#ded8cc] bg-[#1f4b43] p-5 text-white shadow-sm">
              <h2 className="text-base font-semibold">Account details</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-md border border-white/15 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#d6e2dc]">Status</p>
                  <p className="mt-2 font-semibold">{user.is_active ? "Active" : "Disabled"}</p>
                </div>
                <div className="rounded-md border border-white/15 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#d6e2dc]">Created</p>
                  <p className="mt-2 font-semibold">{formatDate(user.created_at)}</p>
                </div>
                <div className="rounded-md border border-white/15 bg-white/5 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#d6e2dc]">Updated</p>
                  <p className="mt-2 font-semibold">{formatDate(user.updated_at)}</p>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  )
}
