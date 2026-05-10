"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Shield, ShieldCheck, Globe, Sun, Moon, AlertCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useTheme } from "@/components/shared/providers/theme-provider"
import { useAuth } from "@/contexts/AuthContext"
import AuraLogo from "@/components/shared/utils/aura-logo"
import { motion, AnimatePresence } from "framer-motion"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function AdminLoginPage() {
    const [showPassword, setShowPassword] = useState(false)
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [showSuccessMessage, setShowSuccessMessage] = useState(false)
    const [isMounted, setIsMounted] = useState(false)
    const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
    const { language, setLanguage, t } = useLanguage()
    const { theme, setTheme } = useTheme()
    const { login, isAuthenticated, isAdmin, loading, user } = useAuth()
    const router = useRouter()

    useEffect(() => {
        setIsMounted(true)
    }, [])

    useEffect(() => {
        if (!loading && isAuthenticated && isAdmin && !showSuccessMessage) {
            router.replace('/dashboard')
        }
    }, [loading, isAuthenticated, isAdmin, showSuccessMessage, router])

    useEffect(() => {
        if (isAuthenticated && isAdmin) {
            if (typeof window !== 'undefined') {
                document.cookie = 'auth=1; path=/; max-age=86400'
                document.cookie = 'role=ADMIN; path=/; max-age=86400'
                document.cookie = `user_id=${user?.id || ''}; path=/; max-age=86400`
            }
        }
    }, [isAuthenticated, isAdmin, user?.id])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        try {
            if (typeof window !== 'undefined' && !isAdmin && !isAuthenticated) {
                localStorage.removeItem('auth')
                localStorage.removeItem('role')
                localStorage.removeItem('user_id')
                localStorage.removeItem('user_subscription_tier')
                document.cookie = 'auth=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
                document.cookie = 'role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
                document.cookie = 'user_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
                document.cookie = 'user_subscription_tier=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;'
            }
            const result = await login(username, password)

            if (result.success && result.user?.role === 'ADMIN') {
                if (typeof window !== 'undefined') {
                    const maxAge = 60 * 60 * 24 * 7;
                    document.cookie = `auth=1; path=/; max-age=${maxAge}; SameSite=Lax`;
                    document.cookie = `role=ADMIN; path=/; max-age=${maxAge}; SameSite=Lax`;
                    document.cookie = `user_id=${result.user.id}; path=/; max-age=${maxAge}; SameSite=Lax`;
                    await new Promise(resolve => setTimeout(resolve, 100));
                }

                const userName = result.user.firstName && result.user.lastName
                    ? `${result.user.firstName} ${result.user.lastName}`
                    : result.user.email

                setSuccess(t("admin.login.success", `Connexion réussie! Bienvenue ${userName}`))
                setShowSuccessMessage(true)

                setTimeout(() => {
                    setShowSuccessMessage(false)
                    router.replace("/dashboard")
                }, 2200)
            } else if (result.success && result.user?.role !== 'ADMIN') {
                setError(t("Accès refusé. Seuls les administrateurs peuvent accéder à cette section.", "Access denied. Only administrators can access this section."))
                setSuccess("")
            } else {
                let errorMsg = result.error || t("Identifiants incorrects. Vérifiez votre email et votre mot de passe.", "Invalid credentials")
                if (errorMsg.includes('prisma') || errorMsg.includes(':')) {
                    errorMsg = t("Impossible de se connecter à la base de données. Veuillez réessayer.", "Unable to connect to the database. Please try again.")
                }
                setError(errorMsg)
                setSuccess("")
            }
        } catch (error) {
            setError(t("Erreur de connexion. Veuillez réessayer ou contacter le support.", "Connection error. Please try again."))
            setSuccess("")
        } finally {
            setIsLoading(false)
        }
    }

    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light")
    }

    const selectLanguage = (nextLanguage: "fr" | "en") => {
        setLanguage(nextLanguage)
        setLanguageMenuOpen(false)
    }

    if (!isMounted || loading) {
        return (
            <main className="min-h-screen flex items-center justify-center bg-[hsl(var(--background))] dark:bg-slate-950">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
                </div>
            </main>
        )
    }

    return (
        <main className="relative min-h-screen lg:grid lg:grid-cols-2">
            {/* ═══════════════════════════════════════════════════ */}
            {/* LEFT PANEL — Brand & Animation (hidden on mobile) */}
            {/* ═══════════════════════════════════════════════════ */}
            <div className="relative hidden h-full flex-col overflow-hidden border-r border-slate-800 bg-slate-950 lg:flex">
                {/* Brand background image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: "url('/adminlogin.png')" }}
                />
                {/* Overlay for text readability */}
                <div className="absolute inset-0 bg-slate-950/70" />

                {/* Center content removed as requested */}
                <div className="z-20 flex flex-1 flex-col items-center justify-center px-12">
                </div>

                {/* Floating elements animation */}
                <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden opacity-30">
                    <motion.div
                        animate={{ y: [0, -20, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
                        className="absolute top-1/4 left-1/4"
                    >
                        <Shield className="w-24 h-24 text-blue-500/20" />
                    </motion.div>
                    <motion.div
                        animate={{ y: [0, 20, 0], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut", delay: 2 }}
                        className="absolute bottom-1/4 right-1/4"
                    >
                        <ShieldCheck className="w-32 h-32 text-indigo-500/20" />
                    </motion.div>
                </div>
            </div>

            {/* ═══════════════════════════════════════════════════ */}
            {/* RIGHT PANEL — Login Form */}
            {/* ═══════════════════════════════════════════════════ */}
            <div className="relative flex min-h-screen flex-col justify-center bg-[hsl(var(--background))] dark:bg-slate-950 p-4 sm:p-8">
                {/* Subtle radial background */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -z-10 opacity-40 dark:opacity-20"
                    style={{ background: `radial-gradient(50% 50% at 50% 30%, rgba(37,99,235,0.08) 0%, transparent 100%)` }}
                />

                {/* Theme and Language Controls */}
                <div className="absolute top-6 right-6 flex items-center space-x-2 z-20">
                    <Button variant="ghost" size="sm" onClick={toggleTheme} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white">
                        {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    </Button>
                    <div className="relative">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setLanguageMenuOpen((open) => !open)}
                            className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                            aria-haspopup="menu"
                            aria-expanded={languageMenuOpen}
                        >
                            <Globe className="w-4 h-4 mr-1" />
                            <span className="text-xs font-medium">{(language || "fr").toUpperCase()}</span>
                        </Button>

                        {languageMenuOpen && (
                            <div
                                role="menu"
                                className="absolute right-0 top-full mt-2 z-50 min-w-[8rem] rounded-md border border-slate-200 bg-popover p-1 text-popover-foreground shadow-md dark:border-slate-800"
                            >
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => selectLanguage("fr")}
                                    className="flex w-full items-center rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                                >
                                    Français
                                </button>
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => selectLanguage("en")}
                                    className="flex w-full items-center rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                                >
                                    English
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Form container */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto w-full max-w-sm space-y-6 z-20 pt-12 lg:pt-0"
                >
                    {/* Main Logo */}
                    <div className="mb-8 flex items-center justify-center text-center">
                        <AuraLogo className="h-40 w-auto mx-auto" width={600} height={180} priority />
                    </div>

                    {/* Header */}
                    <div className="space-y-1.5 text-center">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            {t("Bienvenue sur la section Admin", "Welcome to Admin Section")}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            {t("Connectez-vous pour continuer vers le portail.", "Sign in to continue to the portal.")}
                        </p>
                    </div>

                    {/* Alerts */}
                    {error && (
                        <Alert variant="destructive" className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/50">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription className="text-sm">{error}</AlertDescription>
                        </Alert>
                    )}

                    {success && (
                        <Alert className="border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                            <ShieldCheck className="h-4 w-4" />
                            <AlertDescription className="text-sm">{success}</AlertDescription>
                        </Alert>
                    )}

                    {/* Login Form */}
                    <form className="space-y-4" onSubmit={handleLogin}>
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                {t("Adresse email", "Email Address")}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="admin@aura.ca"
                                className="h-11 bg-[hsl(var(--background))] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]/20"
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                {t("Mot de passe", "Password")}
                            </Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="h-11 pr-11 bg-[hsl(var(--background))] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[hsl(var(--primary))] focus:ring-[hsl(var(--primary))]/20"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-11 bg-[hsl(var(--primary))] hover:bg-blue-700 text-white font-semibold transition-all shadow-sm hover:shadow-md disabled:opacity-50 mt-4"
                        >
                            {isLoading ? (
                                <div className="flex items-center">
                                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white mr-2" />
                                    {t("Connexion...", "Signing in...")}
                                </div>
                            ) : (
                                <div className="flex items-center">
                                    {t("Se connecter", "Sign in")}
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </div>
                            )}
                        </Button>
                    </form>

                    {/* Footer Text */}
                    <p className="text-center text-xs text-slate-400 mt-8">
                        {t("Cette zone est strictement réservée au personnel autorisé.", "This area is strictly restricted to authorized personnel.")}
                    </p>
                </motion.div>
            </div>
        </main>
    )
}
