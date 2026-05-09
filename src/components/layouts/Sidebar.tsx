"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  FileText,
  UserCheck,
  Video,
  CreditCard,
  Settings,
  BarChart3,
  Rss,
  Shield,
} from "lucide-react"
import { useLanguage } from "@/components/shared/providers/language-provider"
import AuraLogo from "@/components/shared/utils/aura-logo"
import { useAuth } from "@/contexts/AuthContext"

const navigation = [
  { name: "Tableau de bord", nameEn: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Utilisateurs", nameEn: "Users", href: "/users", icon: Users },
  { name: "Contenu", nameEn: "Content", href: "/content", icon: FileText },
  { name: "Mon Feed", nameEn: "My Feed", href: "/feed", icon: Rss },
  { name: "Managers", nameEn: "Managers", href: "/managers", icon: UserCheck },
  { name: "Sessions Live", nameEn: "Live Sessions", href: "/live-sessions", icon: Video },
  { name: "Analytics", nameEn: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Abonnements", nameEn: "Subscriptions", href: "/subscriptions", icon: CreditCard },
  { name: "Modération", nameEn: "Moderation", href: "/moderation", icon: Shield },
  { name: "Paramètres", nameEn: "Settings", href: "/settings", icon: Settings },
]

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { language, t } = useLanguage()
  const { user } = useAuth()

  return (
    <div className={cn(
      "fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div className="flex items-center justify-between h-16 px-6 border-b border-[hsl(var(--border))]">
        <AuraLogo />
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        )}
      </div>
      
      <nav className="mt-6 px-3">
        <div className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname?.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {language === 'fr' ? item.name : item.nameEn}
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
