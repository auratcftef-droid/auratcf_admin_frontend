"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import UnifiedLoading from "@/components/shared/loading/UnifiedLoading"
import {
  LayoutDashboard,
  UsersRound,
  LibraryBig,
  Rss,
  UserCog,
  Video,
  ChartNoAxesCombined,
  CreditCard,
  ShieldCheck,
  Settings,
  Search,
  Globe,
  ChevronDown,
  Menu,
  X,
  Bell,
  MessageSquare,
  Sun,
  Moon,
  Check,
  ShieldAlert,
  TriangleAlert,
  CalendarClock,
} from "lucide-react"
import { Suspense } from "react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import { useTheme } from "@/components/shared/providers/theme-provider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import AuraLogo from "@/components/shared/utils/aura-logo"
import AdminLogoutButton from "@/components/shared/utils/AdminLogoutButton"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import { getComprehensiveProfilePictureUrl } from '@/lib/utils/profilePicture'
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"

// ─── Navigation (main items only, utilities moved to sidebar bottom) ──────────
const mainNavigation = [
  { name: "Tableau de bord", nameEn: "Dashboard",      href: "/dashboard",     icon: LayoutDashboard },
  { name: "Utilisateurs",    nameEn: "Users",           href: "/users",         icon: UsersRound      },
  { name: "Contenu",         nameEn: "Content",         href: "/content",       icon: LibraryBig      },
  { name: "Mon Feed",        nameEn: "My Feed",         href: "/feed",          icon: Rss             },
  { name: "Managers",        nameEn: "Managers",        href: "/managers",      icon: UserCog         },
  { name: "Sessions Live",   nameEn: "Live Sessions",   href: "/live-sessions", icon: Video           },
  { name: "Analytics",       nameEn: "Analytics",       href: "/analytics",     icon: ChartNoAxesCombined },
  { name: "Abonnements",     nameEn: "Subscriptions",   href: "/subscriptions", icon: CreditCard      },
  { name: "Modération",      nameEn: "Moderation",      href: "/moderation",    icon: ShieldCheck     },
]

// ─── Derive page title from pathname ─────────────────────────────────────────
const getPageMeta = (pathname: string, language: string) => {
  const all = [
    ...mainNavigation,
    { name: "Paramètres", nameEn: "Settings", href: "/settings", icon: Settings },
  ]
  const match = all.find((n) => pathname === n.href || pathname.startsWith(n.href + "/"))
  if (!match) return { title: language === "fr" ? "Tableau de bord" : "Dashboard", subtitle: language === "fr" ? "Vue générale" : "Overview" }
  const subtitles: Record<string, { fr: string; en: string }> = {
    "/dashboard":     { fr: "Vue générale",           en: "Overview"              },
    "/users":         { fr: "Gestion des utilisateurs", en: "User management"     },
    "/content":       { fr: "Gestion du contenu",     en: "Content management"    },
    "/feed":          { fr: "Votre fil d'actualité",  en: "Your activity feed"    },
    "/managers":      { fr: "Équipe de gestion",      en: "Management team"       },
    "/live-sessions": { fr: "Sessions en direct",     en: "Live sessions"         },
    "/analytics":     { fr: "Données & statistiques", en: "Data & statistics"     },
    "/subscriptions": { fr: "Plans & abonnements",    en: "Plans & subscriptions" },
    "/moderation":    { fr: "Contrôle du contenu",    en: "Content moderation"    },
    "/settings":      { fr: "Préférences système",    en: "System preferences"    },
  }
  const sub = subtitles[match.href]
  return {
    title:    language === "fr" ? match.name    : match.nameEn,
    subtitle: sub ? (language === "fr" ? sub.fr : sub.en) : "",
  }
}

// ─── Inner layout ─────────────────────────────────────────────────────────────
function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen]   = useState(false)
  const [forceLoading, setForceLoading] = useState(true)
  const [userProfile, setUserProfile]   = useState<any>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notificationsLoading, setNotificationsLoading] = useState(false)
  const [notificationsError, setNotificationsError] = useState<string | null>(null)
  const [notifications, setNotifications] = useState<
    Array<{
      id: string
      type?: string
      title: string
      message?: string
      createdAt?: string
      isRead?: boolean
      actionUrl?: string
    }>
  >([])
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0)

  const pathname              = usePathname()
  const router                = useRouter()
  const { language, setLanguage, t } = useLanguage()
  const { theme, setTheme }   = useTheme()
  const { user, isAuthenticated, isAdmin, loading } = useAuth()

  const backendOrigin =
    (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003/api").replace(/\/api\/?$/, "")

  const normalizeImageUrl = (url: string | null | undefined): string => {
    if (!url) return ""
    if (url.startsWith("http://") || url.startsWith("https://")) return url
    if (url.startsWith("/")) return `${backendOrigin}${url}`
    return `${backendOrigin}/uploads/${url}`
  }

  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user || !isAdmin) return
      try {
        const response = await apiClient.get("/users/profile") as any
        const responseData = response?.data || response
        let userData: any = null
        if (response.success && responseData) {
          if (responseData.user && typeof responseData.user === "object") {
            userData = responseData.user
          } else if (responseData.firstName || responseData.email) {
            userData = responseData
          } else if ((response as any).firstName || (response as any).email) {
            userData = response
          }
        }
        if (userData) {
          setUserProfile({
            profileImage: normalizeImageUrl(userData.profileImage || userData.profilePicture || userData.avatar || userData.imageUrl || ""),
            firstName: userData.firstName || user?.firstName || "",
            lastName:  userData.lastName  || user?.lastName  || "",
            email:     userData.email     || user?.email     || "",
          })
        }
      } catch (e) {
        console.error("Error fetching user profile:", e)
      }
    }
    fetchUserProfile()
  }, [user, isAdmin])

  useEffect(() => {
    setForceLoading(true)
    const t = setTimeout(() => setForceLoading(false), 2000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      if (pathname !== "/") router.replace("/")
    }
  }, [user, isAdmin, loading, router, pathname])

  const formatTimeAgo = (value?: string) => {
    if (!value) return ""
    const ts = Date.parse(value)
    if (!Number.isFinite(ts)) return ""
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
    if (diffSec < 60) return language === "fr" ? "a l'instant" : "just now"
    const diffMin = Math.floor(diffSec / 60)
    if (diffMin < 60) return language === "fr" ? `il y a ${diffMin} min` : `${diffMin}m ago`
    const diffHr = Math.floor(diffMin / 60)
    if (diffHr < 24) return language === "fr" ? `il y a ${diffHr} h` : `${diffHr}h ago`
    const diffDay = Math.floor(diffHr / 24)
    return language === "fr" ? `il y a ${diffDay} j` : `${diffDay}d ago`
  }

  const getNotificationIcon = (type?: string) => {
    const k = (type || "").toUpperCase()
    if (k.includes("MESSAGE") || k.includes("CHAT")) return MessageSquare
    if (k.includes("PAY") || k.includes("BILL") || k.includes("SUBSCRIPTION")) return CreditCard
    if (k.includes("SECURITY") || k.includes("AUTH") || k.includes("ACCESS")) return ShieldAlert
    if (k.includes("LIVE") || k.includes("SESSION") || k.includes("SCHEDULE")) return CalendarClock
    if (k.includes("ERROR") || k.includes("WARN") || k.includes("ALERT")) return TriangleAlert
    return Bell
  }

  const fetchNotifications = async () => {
    setNotificationsLoading(true)
    setNotificationsError(null)
    try {
      // Backend route in this project: `/notifications` (not always `/users/notifications`).
      const response = (await apiClient.get("/notifications?limit=8")) as any
      const responseData = response?.data ?? response

      const raw =
        responseData?.notifications ??
        responseData?.data?.notifications ??
        responseData?.data ??
        responseData ??
        []

      const list = Array.isArray(raw) ? raw : []
      const normalized = list
        .map((n: any) => {
          const isRead =
            n?.isRead === true ||
            n?.read === true ||
            n?.status === "READ" ||
            n?.userNotification?.status === "READ" ||
            n?.userNotification?.read === true

          return {
            id: String(n?.id || n?._id || ""),
            type: n?.type || n?.category || n?.kind,
            title: String(n?.title || n?.subject || n?.name || (language === "fr" ? "Notification" : "Notification")),
            message: String(n?.message || n?.content || n?.body || ""),
            createdAt: n?.createdAt || n?.date || n?.timestamp,
            isRead,
            actionUrl: n?.actionUrl || n?.url || n?.link,
          }
        })
        .filter((n: any) => n.id)

      setNotifications(normalized.slice(0, 8))
      setUnreadNotificationsCount(normalized.filter((n: any) => !n.isRead).length)
    } catch (e: any) {
      setNotificationsError(e?.message || "Failed to load notifications")
      setNotifications([])
      setUnreadNotificationsCount(0)
    } finally {
      setNotificationsLoading(false)
    }
  }

  useEffect(() => {
    if (notificationsOpen) {
      fetchNotifications()
    }
  }, [notificationsOpen])

  const markNotificationAsRead = async (notificationId: string) => {
    try {
      await apiClient.markNotificationAsRead(notificationId)
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)))
      setUnreadNotificationsCount((c) => Math.max(0, c - 1))
    } catch {
      // Non-blocking: UI still works even if marking as read fails.
    }
  }

  if (!user || !isAdmin) return null

  if (loading && forceLoading) {
    return <UnifiedLoading />
  }

  if (pathname === "/") return <Suspense fallback={null}>{children}</Suspense>

  const pageMeta    = getPageMeta(pathname, language)
  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    const base  = (user?.email || "").split("@")[0]
    const parts = base.split(/[._-]+/).filter(Boolean)
    return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : (parts[0]?.[0] || "A").toUpperCase()
  }
  const getUserDisplayName = () => {
    if (user?.firstName || user?.lastName) {
      const full = `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
      if (full && full.toLowerCase() !== "admin user") return full
    }
    const base  = (user?.email || "").split("@")[0]
    const parts = base.split(/[._-]+/).filter(Boolean)
    return parts.map((p: string) => p[0].toUpperCase() + p.slice(1)).join(" ") || "Admin"
  }
  const getUserRole = () => "Administrateur"
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light")

  // ─── Sidebar content (shared mobile + desktop) ───────────────────────────
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="pt-2 pb-1 -ml-12">
        <div className="flex items-center justify-start">
          <AuraLogo className="h-24 w-auto" />
        </div>
      </div>

      {/* Main Menu label */}
      <div className="px-6 mb-1">
        <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          {language === "fr" ? "Menu principal" : "Main Menu"}
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5">
        {mainNavigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "group relative flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-medium transition-colors duration-150",
                isActive
                  ? "text-slate-900 dark:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive ? (
                <span
                  aria-hidden="true"
                  className="absolute left-2 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-[hsl(var(--primary))]"
                />
              ) : null}
              <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive ? "opacity-100" : "opacity-70")} />
              <span className={cn(isActive ? "font-semibold" : undefined)}>{language === "fr" ? item.name : item.nameEn}</span>
            </Link>
          )
        })}
      </nav>

      {/* Bottom utilities */}
      <div className="px-3 pb-5 pt-4 border-t border-[hsl(var(--border))] space-y-0.5">
        <Link
          href="/settings"
          onClick={() => setSidebarOpen(false)}
          className={cn(
            "relative flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-colors duration-150",
            pathname === "/settings"
              ? "text-slate-900 dark:text-white"
              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
          )}
          aria-current={pathname === "/settings" ? "page" : undefined}
        >
          {pathname === "/settings" ? (
            <span
              aria-hidden="true"
              className="absolute left-1.5 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-[hsl(var(--primary))]"
            />
          ) : null}
          <Settings className="w-4 h-4 opacity-70 shrink-0" />
          <span>{language === "fr" ? "Paramètres" : "Settings"}</span>
        </Link>

        <AdminLogoutButton
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white transition-colors duration-150 justify-start"
          showIcon={true}
          showText={true}
          confirmLogout={true}
        />
      </div>
    </div>
  )

  return (
    <Suspense fallback={null}>
      {/* ── Outer shell: gray bg ─────────────────────────────────────────── */}
      <div className="min-h-screen w-full overflow-x-hidden bg-[hsl(var(--muted)/0.45)]">
        {/* ── Inner app frame: fills viewport ──────────────────────────── */}
        <div className="flex h-screen w-full overflow-hidden bg-[hsl(var(--background))] shadow-[0_40px_80px_-40px_rgba(15,23,42,0.35)] ring-1 ring-[hsl(var(--border))]">

          {/* ── Mobile sidebar overlay ──────────────────────────────────── */}
          <div className={cn("fixed inset-0 z-50 lg:hidden transition-opacity duration-200",
            sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          )}>
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
            <div className={cn(
              "absolute inset-y-0 left-0 w-64 bg-[hsl(var(--background))] shadow-2xl rounded-r-2xl transition-transform duration-300",
              sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
              {/* Close button */}
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]"
              >
                <X className="w-4 h-4" />
              </button>
              <SidebarContent />
            </div>
          </div>

          {/* ── Desktop Sidebar ─────────────────────────────────────────── */}
          <aside className="hidden lg:flex lg:w-50 xl:w-71 flex-col border-r border-[hsl(var(--border))] shrink-0 bg-[hsl(var(--background))]">
            <SidebarContent />
          </aside>

          {/* ── Main column ─────────────────────────────────────────────── */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

            {/* ── Top Header ──────────────────────────────────────────── */}
            <header className="shrink-0 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]">
              <div className="flex min-w-0 items-center gap-4 px-7 py-[18px]">

                {/* Mobile menu toggle */}
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="lg:hidden p-1.5 rounded-lg text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]"
                >
                  <Menu className="w-5 h-5" />
                </button>

                {/* Page title */}
                <div className="min-w-0 max-w-[240px]">
                  <h1 className="truncate text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    {pathname.startsWith("/dashboard") ? "Dashboard" : pageMeta.title}
                  </h1>
                </div>

                {/* Search — centred */}
                <div className="flex min-w-0 flex-1 justify-center">
                  <div className="relative w-full min-w-0 max-w-xl">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder={language === "fr" ? "Rechercher..." : "Search here..."}
                      className="w-full min-w-0 pl-11 pr-16 py-2.5 rounded-full bg-[hsl(var(--muted)/0.35)] border border-[hsl(var(--border))] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:border-transparent transition dark:text-white"
                    />
                    {/* Keyboard shortcut badge */}
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-0.5 bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-full px-2.5 py-1 text-[10px] text-slate-400 font-mono shadow-sm select-none">
                      ⌘F
                    </span>
                  </div>
                </div>

                {/* Right utilities */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Language */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="flex h-9 items-center gap-1.5 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.45)] px-3 text-xs font-semibold text-slate-700 hover:bg-[hsl(var(--muted))] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] dark:text-slate-200"
                        aria-label={language === "fr" ? "Langue" : "Language"}
                      >
                        <Globe className="w-3.5 h-3.5 opacity-80" />
                        <span className="min-w-[22px] text-center">{(language || "fr").toUpperCase()}</span>
                        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44 rounded-2xl bg-[hsl(var(--background))] border-[hsl(var(--border))] p-1">
                      <DropdownMenuLabel className="text-xs text-[hsl(var(--muted-foreground))]">
                        {language === "fr" ? "Langue" : "Language"}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setLanguage("fr")}
                        className="cursor-pointer rounded-xl"
                      >
                        {language === "fr" && <Check className="w-4 h-4" />}
                        Français
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setLanguage("en")}
                        className="cursor-pointer rounded-xl"
                      >
                        {language === "en" && <Check className="w-4 h-4" />}
                        English
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Link
                    href="/messages"
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.55)] text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                    aria-label={language === "fr" ? "Messages" : "Messages"}
                  >
                    <MessageSquare className="w-[18px] h-[18px]" />
                  </Link>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.55)] text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                    aria-label={language === "fr" ? "Basculer le thème" : "Toggle theme"}
                  >
                    {theme === "dark" ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
                  </button>

                  <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
                    <DropdownMenuTrigger asChild>
                      <button
                        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.55)] text-[hsl(var(--muted-foreground))] transition hover:bg-[hsl(var(--muted))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                        aria-label={language === "fr" ? "Notifications" : "Notifications"}
                      >
                        <Bell className="w-[18px] h-[18px]" />
                        {unreadNotificationsCount > 0 && (
                          <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                            {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
                          </span>
                        )}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="w-[360px] rounded-2xl border-[hsl(var(--border))] bg-[hsl(var(--background))] p-1"
                    >
                      <DropdownMenuLabel className="flex items-center justify-between px-2 py-2">
                        <span className="text-sm font-semibold">
                          {language === "fr" ? "Notifications" : "Notifications"}
                        </span>
                        {unreadNotificationsCount > 0 && (
                          <span className="text-xs font-semibold text-[hsl(var(--muted-foreground))]">
                            {unreadNotificationsCount} {language === "fr" ? "non lues" : "unread"}
                          </span>
                        )}
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />

                      <div className="max-h-[420px] overflow-auto py-1">
                        {notificationsLoading ? (
                          <div className="px-2 py-10 text-center text-sm text-[hsl(var(--muted-foreground))]">
                            {language === "fr" ? "Chargement..." : "Loading..."}
                          </div>
                        ) : notificationsError ? (
                          <div className="px-2 py-6 text-sm text-[hsl(var(--muted-foreground))]">
                            {language === "fr" ? "Impossible de charger les notifications." : "Unable to load notifications."}
                          </div>
                        ) : notifications.length === 0 ? (
                          <div className="px-2 py-10 text-center text-sm text-[hsl(var(--muted-foreground))]">
                            {language === "fr" ? "Aucune notification" : "No notifications"}
                          </div>
                        ) : (
                          notifications.map((n) => {
                            const Icon = getNotificationIcon(n.type)
                            return (
                              <DropdownMenuItem
                                key={n.id}
                                className={cn(
                                  "cursor-pointer rounded-2xl px-2 py-2.5",
                                  !n.isRead && "bg-[hsl(var(--muted)/0.5)]"
                                )}
                                onClick={() => {
                                  if (!n.isRead) markNotificationAsRead(n.id)
                                  if (n.actionUrl) window.location.href = n.actionUrl
                                  setNotificationsOpen(false)
                                }}
                              >
                                <div className="flex w-full items-start gap-3">
                                  <div className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.55)] text-[hsl(var(--muted-foreground))]">
                                    <Icon className="h-[18px] w-[18px]" />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <p className={cn("truncate text-sm", !n.isRead ? "font-semibold text-slate-900 dark:text-white" : "text-slate-800 dark:text-slate-100")}>
                                        {n.title}
                                      </p>
                                      {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-[hsl(var(--primary))]" />}
                                    </div>
                                    {n.message ? (
                                      <p className="mt-0.5 line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
                                        {n.message}
                                      </p>
                                    ) : null}
                                    <p className="mt-1 text-[11px] text-[hsl(var(--muted-foreground))]">
                                      {formatTimeAgo(n.createdAt)}
                                    </p>
                                  </div>
                                </div>
                              </DropdownMenuItem>
                            )
                          })
                        )}
                      </div>

                      {notifications.length > 0 && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild className="cursor-pointer rounded-xl py-2 text-sm">
                            <Link href="/notifications">{language === "fr" ? "Voir tout" : "View all"}</Link>
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Profile */}
                  <button 
                    type="button"
                    className="flex items-center gap-2.5 pl-1 pr-2.5 py-1.5 rounded-2xl hover:bg-[hsl(var(--muted)/0.6)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                    onClick={() => router.push('/profile')}
                  >
                    <Avatar className="w-10 h-10 ring-1 ring-[hsl(var(--border))]">
                      <AvatarImage 
                        src={getComprehensiveProfilePictureUrl(user?.email, userProfile?.profileImage)} 
                        alt={getUserDisplayName()} 
                        className="object-cover" 
                      />
                      <AvatarFallback className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-xs font-semibold">
                        {getUserInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden sm:block text-left min-w-[120px]">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight hover:text-[hsl(var(--primary))] transition-colors">{getUserDisplayName()}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-tight mt-0.5">{getUserRole()}</p>
                    </div>
                  </button>

                </div>
              </div>
            </header>

            {/* ── Page content ────────────────────────────────────────── */}
            <main className="flex-1 overflow-y-auto overflow-x-hidden bg-[hsl(var(--muted)/0.35)]">
              {children}
            </main>

          </div>
        </div>
      </div>
    </Suspense>
  )
}

// ─── Public export ────────────────────────────────────────────────────────────
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutInner>{children}</AdminLayoutInner>
}
