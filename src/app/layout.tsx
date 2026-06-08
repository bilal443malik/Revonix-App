import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Fraunces, IBM_Plex_Sans } from "next/font/google"

import { Providers } from "@/app/providers"

import "./globals.css"

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
})

const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: "Revonix | Personal Finance Assistant",
  description: "Secure personal finance assistant auth flow for Revonix.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
