"use client"

import React from 'react'
import { useSearchParams } from 'next/navigation'
import UnifiedMessagingPage from "@/components/features/messaging/UnifiedMessagingPage"
import { messageService, Contact } from '@/lib/services/messageService'
import { useState, useEffect } from 'react'

export default function AdminMessagesPage() {
  const searchParams = useSearchParams()
  const [preSelectedContact, setPreSelectedContact] = useState<Contact | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const contactId = searchParams?.get('contactId')
    if (contactId) {
      // First ensure conversation exists, then fetch contact details
      const setupConversation = async () => {
        try {
          // Create or get existing conversation
          await messageService.createOrGetConversation(contactId)
          
          // Fetch the contact details
          const response = await messageService.getContacts()
          if (response.success && response.data) {
            const contact = response.data.find(c => c.id === contactId)
            if (contact) {
              setPreSelectedContact(contact)
            }
          }
        } catch (error) {
          console.error('Failed to setup conversation:', error)
        } finally {
          setIsLoading(false)
        }
      }
      
      setupConversation()
    } else {
      setIsLoading(false)
    }
  }, [searchParams])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-4rem)]">
    <UnifiedMessagingPage 
      preSelectedContact={preSelectedContact}
      userRole="ADMIN"
    />
    </div>
  )
}
