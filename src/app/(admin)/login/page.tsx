"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, ShieldCheck, Globe, Sun, Moon, AlertCircle, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from "@/components/language-provider"
import { useTheme } from "@/components/theme-provider"
import { useAuth } from "@/contexts/AuthContext"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import AuraLogo from "@/components/aura-logo"

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const { language, setLanguage, t } = useLanguage()
  const { theme, setTheme } = useTheme()
  const { login, isAuthenticated, isAdmin, loading, user } = useAuth()
  const router = useRouter()

  // Prevent hydration mismatch by only rendering dropdown after mount
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // If already authenticated as admin, redirect to dashboard (but not if showing success message)
  useEffect(() => {
    console.log('🔍 Admin login page - Auth check:', { loading, isAuthenticated, isAdmin, showSuccessMessage })
    if (!loading && isAuthenticated && isAdmin && !showSuccessMessage) {
      console.log('🔄 Redirecting authenticated admin to /admin')
      // Use replace to avoid adding to history stack
      router.replace('/admin')
    }
  }, [loading, isAuthenticated, isAdmin, showSuccessMessage, router])

  // Prevent any cookie clearing when admin is already authenticated
  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      console.log('🛡️ Admin already authenticated - preventing any session clearing')
      // Ensure cookies are properly set
      if (typeof window !== 'undefined') {
        document.cookie = 'auth=1; path=/; max-age=86400' // 24 hours
        document.cookie = 'role=ADMIN; path=/; max-age=86400'
        document.cookie = `user_id=${user?.id || ''}; path=/; max-age=86400`
      }
    }
  }, [isAuthenticated, isAdmin, user?.id])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    // Don't clear success message here - let it show if login succeeds

    try {
      // NEVER clear existing session for admins - this causes the redirect issue
      // Only clear session for non-admin users
      if (typeof window !== 'undefined' && !isAdmin && !isAuthenticated) {
        localStorage.removeItem('auth')
        localStorage.removeItem('role')
        localStorage.removeItem('user_id')
        localStorage.removeItem('user_subscription_tier')
        // Clear cookies
        document.cookie = 'auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        document.cookie = 'role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        document.cookie = 'user_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
        document.cookie = 'user_subscription_tier=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
      }
      const result = await login(username, password)

      if (result.success && result.user?.role === 'ADMIN') {
        console.log('✅ Admin login successful:', result.user.email)
        
        // Explicitly set admin role in cookies to ensure middleware reads it correctly
        if (typeof window !== 'undefined') {
          const maxAge = 60 * 60 * 24 * 7; // 7 days
          document.cookie = `auth=1; path=/; max-age=${maxAge}; SameSite=Lax`;
          document.cookie = `role=ADMIN; path=/; max-age=${maxAge}; SameSite=Lax`;
          document.cookie = `user_id=${result.user.id}; path=/; max-age=${maxAge}; SameSite=Lax`;
          console.log('🍪 Admin role cookie set explicitly:', result.user.role);
          
          // Give browser time to process cookies before redirecting
          // This ensures middleware can read the cookies
          await new Promise(resolve => setTimeout(resolve, 100));
        }

        // Show success message briefly
        const userName = result.user.firstName && result.user.lastName
          ? `${result.user.firstName} ${result.user.lastName}`
          : result.user.email

        setSuccess(t("admin.login.success", `Connexion réussie! Bienvenue ${userName}`))
        setShowSuccessMessage(true) // Prevent immediate redirect

        // Show success message for 1.5 seconds before redirecting
        setTimeout(() => {
          console.log('🚀 Redirecting to /admin dashboard')
          setShowSuccessMessage(false) // Allow redirect
          router.replace("/admin")
        }, 2200) // show success message a bit longer before redirect
      } else if (result.success && result.user?.role !== 'ADMIN') {
        setError(t("Accès refusé. Seuls les administrateurs peuvent accéder à cette section.", "Access denied. Only administrators can access this section."))
        setSuccess("") // Clear success message on error
      } else {
        setError(result.error || t("Identifiants incorrects. Vérifiez votre email et votre mot de passe.", "Invalid credentials"))
        setSuccess("") // Clear success message on error
      }
    } catch (error) {
      console.error('Login error:', error)
      setError(t("Erreur de connexion. Veuillez réessayer ou contacter le support.", "Connection error. Please try again."))
      setSuccess("") // Clear success message on error
    } finally {
      setIsLoading(false)
    }
  }

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_#dbeafe_0,_transparent_25%),radial-gradient(circle_at_bottom_right,_#f1f5f9_0,_transparent_25%)] pointer-events-none" />
      {/* Theme and Language Controls */}
      <div className="fixed top-4 right-4 flex items-center space-x-2 z-10">
        <Button variant="ghost" size="sm" onClick={toggleTheme} className="text-muted-foreground hover:text-foreground">
          {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </Button>

        {isMounted && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <Globe className="w-4 h-4 mr-1" />
                <span className="text-xs font-medium">{(language || "fr").toUpperCase()}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover border-gray-200 dark:border-gray-700">
              <DropdownMenuItem
                onClick={() => setLanguage("fr")}
                className="cursor-pointer text-popover-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <span className="mr-2">🇫🇷</span>
                Français
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setLanguage("en")}
                className="cursor-pointer text-popover-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <span className="mr-2">🇺🇸</span>
                English
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="w-full max-w-xl relative z-10 space-y-6">
        <div className="flex justify-center">
          <AuraLogo className="h-52 w-auto" width={480} height={160} />
        </div>
        <div className="bg-card/90 backdrop-blur rounded-3xl border border-gray-200 dark:border-gray-800 p-10 shadow-2xl">
          <div className="flex items-center justify-center mb-8">
            <div className="flex flex-col items-center gap-3">
              <div className="text-center">
                <h1 className="text-2xl font-bold text-foreground mb-1">{t("Console d'administration", "Admin Console")}</h1>
                <p className="text-muted-foreground text-sm">{t("Connectez-vous pour accéder au tableau de bord", "Sign in to access the dashboard")}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="admin-email" className="block text-sm font-medium text-foreground">
                {t("admin.login.email", "Adresse email")}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <Input
                id="admin-email"
                type="email"
                placeholder={t("admin.login.emailPlaceholder", "admin@exemple.com")}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-11 px-3 bg-background border border-input text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 rounded-md"
                required
              />
              <p className="text-xs text-muted-foreground">
                {t("admin.login.emailHint", "Utilisez l'email administrateur fourni")}
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="admin-password" className="block text-sm font-medium text-foreground">
                {t("auth.password", "Mot de passe")}
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative">
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("admin.login.passwordPlaceholder", "Entrez votre mot de passe")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3 pr-12 bg-background border border-input text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 rounded-md"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <AlertCircle className="w-4 h-4 text-destructive" />
                <span className="text-destructive text-sm">
                  {error || t("Une erreur est survenue. Veuillez réessayer.", "An error occurred. Please try again.")}
                </span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
                <span className="text-green-800 dark:text-green-400 text-sm">{success}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-full transition-all duration-200 disabled:opacity-50 shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin"></div>
                  <span>{t("Connexion...", "Signing in...")}</span>
                </div>
              ) : (
                t("admin.login.signin", "Sign in")
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {t("Besoin d'aide ? Contactez le support technique", "Need help? Contact technical support")}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
