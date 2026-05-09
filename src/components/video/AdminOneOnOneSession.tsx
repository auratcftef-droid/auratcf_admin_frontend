"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAgora } from '@/hooks/useAgora'
import { useMediaDevices } from '@/hooks/useMediaDevices'
import { useAuth } from '@/contexts/AuthContext'
import { VideoGrid } from '@/components/video-grid'
import { ChatPanel } from '@/components/chat-panel'
import { apiClient } from '@/lib/api-client'
import { Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, PhoneOff } from 'lucide-react'

interface OneOnOneSessionProps {
  contactId?: string
  contactName?: string
  sessionId?: string
  onEndCall: () => void
}

interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  message: string
  timestamp: Date
}

export function AdminOneOnOneSession({
  contactId,
  contactName,
  sessionId,
  onEndCall
}: OneOnOneSessionProps) {
  const { user } = useAuth()
  const router = useRouter()
  const channelName = sessionId || contactId || 'default'

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { hasMicrophone, hasCamera, isMicOn, isVideoOn, toggleMic, toggleVideo } = useMediaDevices()

  const {
    client,
    remoteVideoTrack,
    isConnected,
    isConnecting,
    join,
    leave,
    toggleMic: agoraToggleMic,
    toggleVideo: agoraToggleVideo,
    startScreenShare,
    stopScreenShare
  } = useAgora({
    channelName,
    userId: user?.id || '',
    userRole: 'admin',
    onError: (err) => setError(err.message),
    onRemoteUserLeft: () => {
      onEndCall()
    }
  })

  // Join session automatically
  useEffect(() => {
    if (!isConnected && !isConnecting && channelName) {
      join().catch(console.error)
    }
  }, [channelName, isConnected, isConnecting, join])

  // Handle leave session
  const handleLeave = async () => {
    await leave()
    onEndCall()
  }

  // Handle send message
  const handleSendMessage = async (message: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: user?.id || '',
      senderName: `Admin ${user?.firstName || ''}`.trim() || 'Admin',
      message,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, newMessage])
  }

  // Handle screen share
  const handleToggleScreenShare = async () => {
    if (isScreenSharing) {
      await stopScreenShare()
      setIsScreenSharing(false)
    } else {
      await startScreenShare()
      setIsScreenSharing(true)
    }
  }

  if (error) return <div className="text-red-500 p-4">{error}</div>

  return (
    <div className="fixed inset-0 bg-[hsl(var(--background))] z-50 flex flex-col overflow-hidden">
      {/* Professional Header */}
      <div className="bg-[hsl(var(--background))]/90 backdrop-blur-lg border-b border-white/10 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-full flex items-center justify-center shadow-lg shadow-red-500/25">
            <span className="text-lg font-bold text-white">{(contactName || 'A')[0]}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Admin 1-on-1 with {contactName || 'User'}</h2>
            <p className={`text-sm flex items-center gap-1 ${isConnected ? 'text-green-400' : isConnecting ? 'text-yellow-400' : 'text-red-400'}`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : isConnecting ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'}`}></span>
              {isConnected ? "Connected" : isConnecting ? "Connecting..." : "Disconnected"}
            </p>
          </div>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <VideoGrid
            role="tutor"
            participants={[]}
            screenShareStream={null}
            isScreenSharing={isScreenSharing}
            localVideoStream={null}
          />

          {/* Professional Control Bar */}
          <div className="bg-[hsl(var(--background))]/80 backdrop-blur-lg border-t border-white/10 p-6">
            <div className="max-w-4xl mx-auto flex items-center justify-center gap-6">
              {/* Mic Button */}
              <button
                onClick={() => {
                  toggleMic()
                  agoraToggleMic(!isMicOn)
                }}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg ${
                  isMicOn 
                    ? 'bg-green-600 hover:bg-green-700 shadow-green-500/25 shadow-lg' 
                    : 'bg-red-600 hover:bg-red-700 shadow-red-500/25 shadow-lg'
                }`}
              >
                {isMicOn ? <Mic className="w-6 h-6 text-white" /> : <MicOff className="w-6 h-6 text-white" />}
              </button>

              {/* Video Button */}
              <button
                onClick={() => {
                  toggleVideo()
                  agoraToggleVideo(!isVideoOn)
                }}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg ${
                  isVideoOn 
                    ? 'bg-green-600 hover:bg-green-700 shadow-green-500/25 shadow-lg' 
                    : 'bg-red-600 hover:bg-red-700 shadow-red-500/25 shadow-lg'
                }`}
              >
                {isVideoOn ? <Video className="w-6 h-6 text-white" /> : <VideoOff className="w-6 h-6 text-white" />}
              </button>

              {/* Screen Share */}
              <button
                onClick={handleToggleScreenShare}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg backdrop-blur-sm ${
                  isScreenSharing 
                    ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/25 shadow-lg' 
                    : 'bg-white/10 hover:bg-white/20 border border-white/20'
                }`}
              >
                <MonitorUp className="w-6 h-6 text-white" />
              </button>

              {/* Chat */}
              <button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg backdrop-blur-sm relative ${
                  isChatOpen 
                    ? 'bg-black hover:bg-black/80 border border-white/30 shadow-lg' 
                    : 'bg-white/10 hover:bg-white/20 border border-white/20'
                }`}
              >
                <MessageSquare className="w-6 h-6 text-white" />
                {messages.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {messages.length}
                  </span>
                )}
              </button>

              {/* End Call */}
              <button
                onClick={handleLeave}
                className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-red-500/25 shadow-lg"
              >
                <PhoneOff className="w-6 h-6 text-white" />
              </button>
            </div>
          </div>
        </div>

        {isChatOpen && (
          <div className="w-80 bg-[hsl(var(--background))]/90 backdrop-blur-lg border-l border-white/10">
            <ChatPanel
              messages={messages}
              currentUserId={user?.id}
              onSendMessage={handleSendMessage}
              onClose={() => setIsChatOpen(false)}
              isConnected={isConnected}
            />
          </div>
        )}
      </div>
    </div>
  )
}
