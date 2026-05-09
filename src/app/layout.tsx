import type React from "react"
import "./globals.css"
import { ThemeProvider } from "@/components/shared/providers/theme-provider"
import { LanguageProvider } from "@/components/shared/providers/language-provider"
import { AuthProvider } from "@/contexts/AuthContext"
import ErrorBoundary from "@/components/shared/providers/error-boundary"
import { Toaster } from "sonner"

export const dynamic = 'force-dynamic'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <LanguageProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <AuthProvider>
              <ErrorBoundary>
                <div className="min-h-screen transition-colors duration-200">{children}</div>
                <Toaster position="top-right" richColors />
              </ErrorBoundary>
            </AuthProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  )
}