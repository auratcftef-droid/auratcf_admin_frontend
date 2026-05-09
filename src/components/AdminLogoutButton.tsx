'use client'

import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'

interface AdminLogoutButtonProps {
  className?: string
  showIcon?: boolean
  showText?: boolean
  confirmLogout?: boolean
  size?: 'sm' | 'default' | 'lg'
}

export default function AdminLogoutButton({ 
  className = '',
  showIcon = true,
  showText = true,
  confirmLogout = false,
  size = 'default'
}: AdminLogoutButtonProps) {
  const { logout } = useAuth()

  const handleLogout = () => {
    if (confirmLogout) {
      if (window.confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        logout()
      }
    } else {
      logout()
    }
  }

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={handleLogout}
      className={`text-red-600 hover:bg-red-50 hover:text-red-700 ${className}`}
    >
      {showIcon && <LogOut className="w-4 h-4 mr-2" />}
      {showText && 'Déconnexion'}
    </Button>
  )
}
