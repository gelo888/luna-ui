import type { Metadata } from "next"
import { Inter } from "next/font/google"

import { Toaster } from "@/components/ui/toast"
import { modeScript } from "@/showcase/mode"
import { ModeToggle } from "@/showcase/mode-toggle"
import { Sidebar } from "@/showcase/sidebar"
import "./globals.css"

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "luna-ui Showcase",
  description: "React components for the Luna design system.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
      </head>
      <body className="min-h-full">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-14 items-center justify-end border-b px-6">
              <ModeToggle />
            </header>
            <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">{children}</main>
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  )
}
