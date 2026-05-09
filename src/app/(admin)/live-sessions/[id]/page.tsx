"use client"

import { AdminGroupSession } from "@/components/video/AdminGroupSession"
import { Suspense, useEffect, useState } from "react"
import { SessionSkeleton } from "@/components/session-skeleton"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

export default function AdminLiveSessionPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.push('/')
      return
    }

    // Only admins allowed in admin app
    if (user.role !== 'ADMIN') {
      router.push('/welcome')
      return
    }

    setIsCheckingAccess(false)
  }, [user, loading, router])

  if (loading || isCheckingAccess) {
    return <SessionSkeleton />
  }

  return (
    <div className="h-screen w-screen overflow-hidden">
      <Suspense fallback={<SessionSkeleton />}>
        <AdminGroupSession />
      </Suspense>
    </div>
  )
}
