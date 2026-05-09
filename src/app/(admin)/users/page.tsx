"use client"

import { UsersView } from "@/components/views/users/UsersView"
import { useUsersData } from "@/hooks/users/useUsersData"

export default function UsersPage() {
  const usersData = useUsersData()
  
  return (
    <UsersView {...usersData} />
  )
}
