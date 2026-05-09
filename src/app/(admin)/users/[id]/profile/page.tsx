"use client"

import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api-client'
import { toast } from 'sonner'
import { useLanguage } from '@/components/shared/providers/language-provider'
import { EmeraldLoader } from '@/components/shared/utils/EmeraldLoader'
import UserProfileLayout from '@/components/modules/users/profile/UserProfileLayout'
import type { EnhancedUser } from '@/types/user'

export default function UserProfilePage() {
  const { t } = useLanguage()
  const params = useParams()
  const userId = params.id as string
  
  const [user, setUser] = useState<EnhancedUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (userId) {
      fetchUserProfile()
    }
  }, [userId])

  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get(`/admin/users/${userId}`)
      
      if (response.success) {
        setUser(response.data as EnhancedUser);
      } else {
        throw new Error(response.error?.message || 'Failed to fetch user profile')
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.error?.message || 
        error?.message || 
        t("Erreur lors du chargement du profil", "Error loading profile")
      )
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <EmeraldLoader message={t("Chargement du profil...", "Loading profile...")} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {t("Utilisateur non trouvé", "User Not Found")}
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {t("L'utilisateur demandé n'existe pas", "The requested user does not exist")}
          </p>
        </div>
      </div>
    )
  }

  return <UserProfileLayout user={user} />
}
