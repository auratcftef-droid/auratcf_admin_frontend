"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { VideoGrid } from "@/components/video-grid"
import { ChatPanel } from "@/components/chat-panel"
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  MessageSquare,
  PhoneOff,
  Users,
  Circle,
  Hand,
  LogIn,
  XCircle,
  AlertCircle,
  X,
  UserX,
} from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { apiClient } from "@/lib/api-client"
import { socketService } from "@/lib/services/socketService"
// Dynamic import for AgoraRTC to avoid SSR issues
let AgoraRTC: any = null
let globalAgoraClient: any = null
let globalJoining = false
let globalJoined = false
let globalInitStarted = false
if (typeof window !== 'undefined') {
  import("agora-rtc-sdk-ng").then((module) => {
    AgoraRTC = module.default
  })
}

interface LiveSession {
  id: string
  title: string
  instructor: {
    id: string
    firstName: string
    lastName: string
    email: string
    profilePicture?: string
  }
  status: "SCHEDULED" | "LIVE" | "ENDED"
  startTime: Date
  endTime?: Date
  participantCount: number
  isRecording: boolean
}

interface Participant {
  id: string
  name: string
  isMuted: boolean
  isVideoOn: boolean
  isPresenting: boolean
  hasHandRaised: boolean
  isHost: boolean
  role: "ADMIN" | "SENIOR_MANAGER" | "JUNIOR_MANAGER" | "STUDENT"
  profilePicture?: string
}

interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  senderProfilePicture?: string
  message: string
  timestamp: Date
  isSystemMessage?: boolean
}

interface SessionApiResponse {
  session: {
    id: string
    title: string
    status: string
    date: string
    startTime?: string
    isRecording?: boolean
    createdBy?: {
      id: string
      firstName: string
      lastName: string
      email?: string
      profilePicture?: string
    }
    _count?: {
      participants: number
    }
  }
}

interface ParticipantsApiResponse {
  id: string
  name: string
  isMuted: boolean
  isVideoOn: boolean
  isPresenting: boolean
  hasHandRaised: boolean
  isHost: boolean
  role: string
  profilePicture?: string
}

export function AdminGroupSession() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const sessionId = params?.id as string

  const [isMicOn, setIsMicOn] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [screenShareStream, setScreenShareStream] = useState<MediaStream | null>(null)
  const [screenShareTrack, setScreenShareTrack] = useState<any>(null)
  const [isHandRaised, setIsHandRaised] = useState(false)
  const [localVideoStream, setLocalVideoStream] = useState<MediaStream | null>(null)
  const [callState, setCallState] = useState<'in-call' | 'left' | 'ended'>('in-call')
  
  // Agora related states
  const [agoraClient, setAgoraClient] = useState<any>(null)
  const [localAudioTrack, setLocalAudioTrack] = useState<any>(null)
  const [localVideoTrack, setLocalVideoTrack] = useState<any>(null)
  const [isAgoraInitialized, setIsAgoraInitialized] = useState(false)
  const [isAgoraInitializing, setIsAgoraInitializing] = useState(false)
  // Tracks only users actually present in the Agora channel (not just DB-registered participants)
  const [agoraRemoteUsers, setAgoraRemoteUsers] = useState<{ uid: number; videoTrack?: any; audioTrack?: any; name?: string; profilePicture?: string }[]>([])
  
  // Refs for cleanup
  const agoraClientRef = useRef<any>(null)
  const localAudioTrackRef = useRef<any>(null)
  const localVideoTrackRef = useRef<any>(null)
  const initStartedRef = useRef(false)
  const joiningRef = useRef(false)
  const joinedRef = useRef(false)

  // Device detection states
  const [hasCamera, setHasCamera] = useState<boolean | null>(null)
  const [hasMicrophone, setHasMicrophone] = useState<boolean | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [microphoneError, setMicrophoneError] = useState<string | null>(null)
  
  // Real data state
  const [session, setSession] = useState<LiveSession | null>(null)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [loading, setLoading] = useState(true)

  // Detect available devices
  useEffect(() => {
    const detectDevices = async () => {
      if (typeof window === 'undefined') return

      try {
        // Check for camera
        try {
          const videoStream = await navigator.mediaDevices.getUserMedia({ video: true })
          setHasCamera(true)
          setCameraError(null)
          videoStream.getTracks().forEach(track => track.stop())
        } catch (error: any) {
          setHasCamera(false)
          if (error.name === 'NotFoundError') {
            setCameraError('No camera found')
          } else if (error.name === 'NotAllowedError') {
            setCameraError('Camera access denied')
          } else {
            setCameraError('Camera error')
          }
        }

        // Check for microphone
        try {
          const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true })
          setHasMicrophone(true)
          setMicrophoneError(null)
          audioStream.getTracks().forEach(track => track.stop())
        } catch (error: any) {
          setHasMicrophone(false)
          if (error.name === 'NotFoundError') {
            setMicrophoneError('No microphone found')
          } else if (error.name === 'NotAllowedError') {
            setMicrophoneError('Microphone access denied')
          } else {
            setMicrophoneError('Microphone error')
          }
        }
        
        // Auto-start will be handled in a separate useEffect
        
      } catch (error) {
        console.error("Device detection failed:", error)
      }
    }

    detectDevices()
  }, [])

  // Auto-start camera and microphone when devices are detected - DISABLED
  // useEffect(() => {
  //   if (hasCamera && hasMicrophone && !isVideoOn && !isMicOn) {
  //     setIsVideoOn(true)
  //     setIsMicOn(true)
  //     console.log("🎥 Auto-starting camera and microphone")
  //   }
  // }, [hasCamera, hasMicrophone, isVideoOn, isMicOn])

  // Socket.IO integration — hand-raise, session-ended, kicked, participant-left
  useEffect(() => {
    if (!sessionId || !user?.id) return

    const roomId = `live-session:${sessionId}`
    let pollInterval: NodeJS.Timeout | null = null
    let joined = false

    if (!socketService.getConnectionStatus() && user) {
      socketService.initializeSocket(user)
    }

    const tryJoinRoom = () => {
      if (joined) return
      if (socketService.getConnectionStatus()) {
        socketService.joinRoom(roomId)
        joined = true
        if (pollInterval) { clearInterval(pollInterval); pollInterval = null }
      }
    }

    tryJoinRoom()
    if (!joined) {
      let attempts = 0
      pollInterval = setInterval(() => {
        attempts++
        tryJoinRoom()
        if (joined || attempts >= 20) {
          if (pollInterval) { clearInterval(pollInterval); pollInterval = null }
        }
      }, 500)
    }

    const handleSessionEnded = (event: Event) => {
      const data = (event as CustomEvent).detail
      console.log('Session ended event:', data)
      setCallState('ended')
      if (agoraClientRef.current) agoraClientRef.current.leave().catch(() => {})
    }

    const handleSessionKicked = (event: Event) => {
      const data = (event as CustomEvent).detail
      console.log('Kicked from session:', data)
      setCallState('ended')
      if (agoraClientRef.current) agoraClientRef.current.leave().catch(() => {})
    }

    const handleParticipantLeft = (event: Event) => {
      const data = (event as CustomEvent).detail
      if (data?.userId) {
        setParticipants(prev => prev.filter(p => p.id !== data.userId))
      }
    }

    const handleRemoteHandRaise = (event: Event) => {
      const data = (event as CustomEvent).detail
      if (data?.userId) {
        setParticipants(prev =>
          prev.map(p => p.id === data.userId ? { ...p, hasHandRaised: !!data.raised } : p)
        )
      }
    }

    window.addEventListener('live-session:ended', handleSessionEnded)
    window.addEventListener('live-session:kicked', handleSessionKicked)
    window.addEventListener('live-session:participant-left', handleParticipantLeft)
    window.addEventListener('live-session:hand-raise', handleRemoteHandRaise)

    return () => {
      if (pollInterval) clearInterval(pollInterval)
      if (joined) socketService.leaveRoom(roomId)
      window.removeEventListener('live-session:ended', handleSessionEnded)
      window.removeEventListener('live-session:kicked', handleSessionKicked)
      window.removeEventListener('live-session:participant-left', handleParticipantLeft)
      window.removeEventListener('live-session:hand-raise', handleRemoteHandRaise)
    }
  }, [sessionId, user?.id])

  // Load session data
  useEffect(() => {
    const loadSessionData = async () => {
      if (!sessionId || !user?.id) {
        return
      }

      console.log(' Loading session data for session ID:', sessionId);
      try {
        setLoading(true)
        
        // Fetch actual session data from API
        const response = await apiClient.get(`/live-sessions/${sessionId}`)
        
        if (response.success && response.data) {
          const apiResponse = response.data as SessionApiResponse
          const sessionData = apiResponse.session
          console.log(' 29Session data loaded successfully:', {
            id: sessionData.id,
            title: sessionData.title,
            status: sessionData.status,
            createdBy: sessionData.createdBy?.firstName,
            participantCount: sessionData._count?.participants
          });
          
          setSession({
            id: sessionData.id,
            title: sessionData.title || "Live Session",
            instructor: {
              id: sessionData.createdBy?.id || "",
              firstName: sessionData.createdBy?.firstName || "Instructor",
              lastName: sessionData.createdBy?.lastName || "",
              email: sessionData.createdBy?.email || "",
              profilePicture: sessionData.createdBy?.profilePicture
            },
            status: (sessionData.status as "SCHEDULED" | "LIVE" | "ENDED") || "LIVE",
            startTime: new Date(sessionData.date),
            participantCount: sessionData._count?.participants || 0,
            isRecording: sessionData.isRecording || false
          })

          // Auto-start session if admin/manager/creator joins and session is SCHEDULED
          const isCreator = user?.id === sessionData.createdBy?.id;
          console.log(' Session status check:', {
            sessionStatus: sessionData.status,
            userRole: user?.role,
            isCreator,
            userId: user?.id,
            creatorId: sessionData.createdBy?.id
          });
          
          if (sessionData.status === "SCHEDULED" && user?.role && (["ADMIN", "SENIOR_MANAGER", "JUNIOR_MANAGER"].includes(user.role) || isCreator)) {
            console.log('🚀 Attempting to update session status to LIVE...');
            try {
              const response = await apiClient.put(`/live-sessions/${sessionId}/status`, {
                status: 'LIVE'
              })
              console.log('Session status update response:', response);
              console.log('Session status updated to LIVE by', isCreator ? 'creator' : user.role)
              // Update local session state to reflect the change
              setSession(prev => prev ? { ...prev, status: "LIVE" } : null)
            } catch (error) {
              console.error('Failed to update session status:', error)
            }
          } else {
            console.log(' Session status update skipped:', {
              reason: sessionData.status !== "SCHEDULED" ? 'Session not SCHEDULED' : 'User not authorized'
            });
          }

          // Fetch participants
          const participantsResponse = await apiClient.get(`/live-sessions/${sessionId}/participants`)
          if (participantsResponse.success) {
            const participantsData = (participantsResponse.data as any[]) || []
            const mappedParticipants: Participant[] = participantsData.map((p: any) => ({
              id: p.id,
              name: p.name || `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Participant',
              isMuted: p.isMuted || false,
              isVideoOn: p.isVideoOn || false,
              isPresenting: p.isPresenting || false,
              hasHandRaised: p.hasHandRaised || false,
              isHost: p.isHost || false,
              role: (p.role as "ADMIN" | "SENIOR_MANAGER" | "JUNIOR_MANAGER" | "STUDENT") || 'STUDENT',
              profilePicture: p.profileImage || p.profilePicture || undefined,
            }))
            setParticipants(mappedParticipants)
          }

          // Fetch chat messages
          const messagesResponse = await apiClient.get(`/live-sessions/${sessionId}/messages`)
          if (messagesResponse.success) {
            const messages = (messagesResponse.data as ChatMessage[]) || []
            // Ensure timestamps are Date objects
            const messagesWithDates = messages.map(msg => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }))
            setChatMessages(messagesWithDates)
          }
        } else {
          throw new Error("Failed to fetch session data")
        }

        setIsConnected(true)
      } catch (error) {
        console.error("Failed to load session data:", error)
        setIsConnected(false)
        
        // Fallback data with proper error handling
        setSession({
          id: sessionId,
          title: "Live Session",
          instructor: {
            id: "",
            firstName: "Loading...",
            lastName: "",
            email: "",
            profilePicture: undefined
          },
          status: "LIVE",
          startTime: new Date(),
          participantCount: 0,
          isRecording: false
        })
      } finally {
        setLoading(false)
      }
    }

    loadSessionData()
  }, [sessionId, user?.id])

  // Auto-refresh session data every 5 seconds for better real-time updates
  useEffect(() => {
    if (!sessionId) return

    const refreshInterval = setInterval(async () => {
      try {
        console.log("🔄 Auto-refreshing session data...")
        
        // Refresh participants
        const participantsResponse = await apiClient.get(`/live-sessions/${sessionId}/participants`)
        if (participantsResponse.success) {
          const participantsData = (participantsResponse.data as any[]) || []
          const mappedParticipants: Participant[] = participantsData.map((p: any) => ({
            id: p.id,
            name: p.name || `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Participant',
            isMuted: p.isMuted || false,
            isVideoOn: p.isVideoOn || false,
            isPresenting: p.isPresenting || false,
            hasHandRaised: p.hasHandRaised || false,
            isHost: p.isHost || false,
            role: (p.role as "ADMIN" | "SENIOR_MANAGER" | "JUNIOR_MANAGER" | "STUDENT") || 'STUDENT',
            profilePicture: p.profileImage || p.profilePicture || undefined,
          }))
          
          console.log(`👥 Fetched ${mappedParticipants.length} participants from API:`, mappedParticipants.map(p => p.name))
          
          setParticipants(prevParticipants => {
            const previousCount = prevParticipants.length
            const newCount = mappedParticipants.length
            
            if (previousCount !== newCount) {
              console.log(`👥 Participant count changed: ${previousCount} → ${newCount}`)
              console.log(`👥 Previous participants:`, prevParticipants.map(p => p.name))
              console.log(`👥 New participants:`, mappedParticipants.map(p => p.name))
            }
            
            return mappedParticipants
          })
        }

        // Refresh chat messages
        const messagesResponse = await apiClient.get(`/live-sessions/${sessionId}/messages`)
        if (messagesResponse.success) {
          const messages = (messagesResponse.data as ChatMessage[]) || []
          const messagesWithDates = messages.map(msg => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
          // Sort by timestamp
          messagesWithDates.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
          
          setChatMessages(prevMessages => {
            const previousCount = prevMessages.length
            const newCount = messagesWithDates.length
            
            // Only update if there are new messages
            if (newCount > previousCount) {
              console.log(`💬 New messages received: ${previousCount} → ${newCount}`)
              return messagesWithDates
            }
            // Check if any message IDs are different (in case messages were edited/deleted)
            const prevIds = new Set(prevMessages.map(m => m.id))
            const newIds = new Set(messagesWithDates.map(m => m.id))
            if (prevIds.size !== newIds.size || [...newIds].some(id => !prevIds.has(id))) {
              return messagesWithDates
            }
            // No changes, keep previous messages
            return prevMessages
          })
        }

        // Refresh session status
        const sessionResponse = await apiClient.get(`/live-sessions/${sessionId}`)
        if (sessionResponse.success) {
          const apiResponse = sessionResponse.data as SessionApiResponse
          const sessionData = apiResponse.session
          
          setSession(prev => {
            if (!prev) return null
            
            const newStatus = (sessionData.status as "SCHEDULED" | "LIVE" | "ENDED") || prev.status
            const newParticipantCount = sessionData._count?.participants || prev.participantCount
            const newIsRecording = sessionData.isRecording || prev.isRecording
            
            // Log status changes
            if (prev.status !== newStatus) {
              console.log(` Session status changed: ${prev.status} → ${newStatus}`)
            }
            if (prev.participantCount !== newParticipantCount) {
              console.log(` Session participant count changed: ${prev.participantCount} → ${newParticipantCount}`)
            }
            
            return {
              ...prev,
              status: newStatus,
              participantCount: newParticipantCount,
              isRecording: newIsRecording
            }
          })
        }
      } catch (error) {
        console.error("Auto-refresh failed:", error)
      }
    }, 5000) // Refresh every 5 seconds for better real-time updates

    return () => clearInterval(refreshInterval)
  }, [sessionId]) // Fixed: removed participants.length and chatMessages.length from dependencies

  // Cleanup: Admin/manager is the host — no /leave endpoint exists for their role.
  // Just clean up Agora tracks locally on unmount.
  useEffect(() => {
    return () => {
      if (localAudioTrackRef.current) {
        try { localAudioTrackRef.current.close() } catch (_) {}
        localAudioTrackRef.current = null
      }
      if (localVideoTrackRef.current) {
        try { localVideoTrackRef.current.close() } catch (_) {}
        localVideoTrackRef.current = null
      }
    }
  }, [])

  // Handle chat functionality
  const handleSendMessage = async (message: string) => {
    if (message.trim() && sessionId) {
      try {
        const response = await apiClient.post(`/live-sessions/${sessionId}/messages`, {
          message: message.trim()
        })
        
        if (response.success) {
          const newMessage = response.data as ChatMessage
          // Ensure timestamp is a Date object
          const messageWithDate = {
            ...newMessage,
            timestamp: new Date(newMessage.timestamp)
          }
          setChatMessages(prev => [...prev, messageWithDate])
        }
      } catch (error) {
        console.error("Failed to send message:", error)
      }
    }
  }

  // Initialize Agora with proper error handling
  useEffect(() => {
    const initAgora = async () => {
      if (!sessionId || !user?.id || isAgoraInitialized || isAgoraInitializing || typeof window === 'undefined') return
      if (globalInitStarted || globalJoining || globalJoined) {
        console.log("Agora initialization already in progress (module-level guard), skipping...")
        return
      }
      if (initStartedRef.current || joiningRef.current || joinedRef.current) {
        console.log("Agora initialization already in progress (ref guard), skipping...")
        return
      }

      globalInitStarted = true
      initStartedRef.current = true

      try {
        setIsAgoraInitializing(true)
        console.log("Initializing Agora RTC...")
        
        // Wait for AgoraRTC to be loaded
        if (!AgoraRTC) {
          const agoraModule = await import("agora-rtc-sdk-ng")
          AgoraRTC = agoraModule.default
        }
        
        // Set up autoplay failure handler (if available)
        if (AgoraRTC && AgoraRTC.onAutoplayFailed) {
          AgoraRTC.onAutoplayFailed(() => {
            console.log("Autoplay failed - user interaction required")
            // You can show a play button here
          })
        }

        // Create Agora client
        const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })
        setAgoraClient(client)
        agoraClientRef.current = client

        // Compute stable numeric UID from user.id string (same algorithm as student)
        let numericUid = 0
        for (let i = 0; i < user.id.length; i++) {
          const char = user.id.charCodeAt(i)
          numericUid = ((numericUid << 5) - numericUid) + char
          numericUid = numericUid & numericUid
        }
        const finalNumericUid = (Math.abs(numericUid) % 2147483646) + 1

        // Get Agora token from backend
        const tokenResponse = await apiClient.post(`/agora/rtc/token`, {
          channelName: sessionId,
          role: "publisher",
          uid: finalNumericUid,
        })

        if (!tokenResponse.success || !tokenResponse.data) {
          throw new Error("Failed to get Agora RTC token")
        }

        const tokenData = tokenResponse.data as { token: string; uid: number }
        if (!tokenData.token) {
          throw new Error("No token received from server")
        }

        const { token } = tokenData
        const APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID || "dddd690283894422ac4f4336bac4a325"

        // Check if App ID is properly configured
        if (!APP_ID || APP_ID === "your-agora-app-id-here") {
          console.warn("⚠️ Agora App ID not configured. Please set NEXT_PUBLIC_AGORA_APP_ID in .env")
          setIsAgoraInitialized(false)
          return
        }

        console.log("Joining Agora channel:", sessionId, "with App ID:", APP_ID, "UID:", finalNumericUid)
        
        // Check if already joined
        if (joinedRef.current) {
          console.log("⚠️ Already joined, skipping join...")
          return
        }
        
        joiningRef.current = true
        try {
          await client.join(APP_ID, sessionId, token, finalNumericUid)
          joinedRef.current = true
          joiningRef.current = false
        } catch (joinError: any) {
          joiningRef.current = false
          if (joinError.code === 'UID_CONFLICT') {
            console.log("⚠️ UID_CONFLICT detected, leaving and rejoining...")
            try {
              await client.leave()
              await new Promise(resolve => setTimeout(resolve, 500)) // Wait before rejoining
              await client.join(APP_ID, sessionId, token, finalNumericUid)
              joinedRef.current = true
              console.log("✅ Successfully rejoined after UID_CONFLICT")
            } catch (retryError) {
              console.error("❌ Failed to rejoin after UID_CONFLICT:", retryError)
              throw retryError
            }
          } else {
            throw joinError
          }
        }

        console.log("✅ Agora client joined successfully")
        
        // Wait for connection to stabilize
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Auto-publish video and audio tracks for tutor (instructor)
        if (user.role !== "STUDENT" && hasCamera !== false && hasMicrophone !== false) {
          try {
            const tracksToPublish: any[] = []
            
            // Create and publish video track
            if (hasCamera) {
              try {
                const videoTrack = await AgoraRTC.createCameraVideoTrack()
                localVideoTrackRef.current = videoTrack
                setLocalVideoTrack(videoTrack)
                
                // Create MediaStream from track for preview
                if (videoTrack.getMediaStreamTrack) {
                  const stream = new MediaStream([videoTrack.getMediaStreamTrack()])
                  setLocalVideoStream(stream)
                }
                
                tracksToPublish.push(videoTrack)
                setIsVideoOn(true)
                console.log("✅ Video track created")
              } catch (videoError: any) {
                if (videoError.code !== 'DEVICE_NOT_FOUND') {
                  console.warn("⚠️ Failed to create video track:", videoError)
                }
              }
            }
            
            // Create and publish audio track
            if (hasMicrophone) {
              try {
                const audioTrack = await AgoraRTC.createMicrophoneAudioTrack()
                localAudioTrackRef.current = audioTrack
                setLocalAudioTrack(audioTrack)
                tracksToPublish.push(audioTrack)
                setIsMicOn(true)
                console.log("✅ Audio track created")
              } catch (audioError: any) {
                if (audioError.code !== 'DEVICE_NOT_FOUND') {
                  console.warn("⚠️ Failed to create audio track:", audioError)
                }
              }
            }
            
            // Publish tracks if connection is ready
            if (tracksToPublish.length > 0 && client.connectionState === 'CONNECTED') {
              try {
                await client.publish(tracksToPublish)
                console.log("✅ Tracks published successfully")
              } catch (publishError) {
                console.warn("⚠️ Failed to publish tracks:", publishError)
              }
            }
          } catch (error) {
            console.warn("⚠️ Failed to auto-publish tracks:", error)
          }
        }
        
        setIsAgoraInitialized(true)
        setIsAgoraInitializing(false)

        // Show tile immediately when user enters channel — even before they publish media
        client.on("user-joined", (user: any) => {
          console.log("Remote user joined channel:", user.uid)
          setAgoraRemoteUsers(prev => {
            if (prev.find(u => u.uid === user.uid)) return prev
            return [...prev, { uid: user.uid }]
          })
        })

        // Handle remote users
        client.on("user-published", async (user: any, mediaType: any) => {
          console.log("Remote user published:", user.uid, mediaType)
          try {
            await client.subscribe(user, mediaType)
            setAgoraRemoteUsers(prev => {
              const existing = prev.find(u => u.uid === user.uid)
              if (existing) {
                return prev.map(u => u.uid === user.uid ? {
                  ...u,
                  videoTrack: mediaType === "video" ? user.videoTrack : u.videoTrack,
                  audioTrack: mediaType === "audio" ? user.audioTrack : u.audioTrack,
                } : u)
              }
              return [...prev, {
                uid: user.uid,
                videoTrack: mediaType === "video" ? user.videoTrack : undefined,
                audioTrack: mediaType === "audio" ? user.audioTrack : undefined,
              }]
            })
            if (mediaType === "audio" && user.audioTrack) {
              user.audioTrack.play()
            }
          } catch (error) {
            console.error("Failed to handle remote user:", error)
          }
        })

        client.on("user-unpublished", (user: any, mediaType: any) => {
          console.log("Remote user unpublished:", user.uid, mediaType)
          setAgoraRemoteUsers(prev => prev.map(u => u.uid === user.uid ? {
            ...u,
            videoTrack: mediaType === "video" ? undefined : u.videoTrack,
            audioTrack: mediaType === "audio" ? undefined : u.audioTrack,
          } : u))
        })

        client.on("user-left", (user: any) => {
          console.log("Remote user left:", user.uid)
          setAgoraRemoteUsers(prev => prev.filter(u => u.uid !== user.uid))
        })

        // Handle existing users already in channel at join time
        const existingUsers = client.remoteUsers || []
        for (const remoteUser of existingUsers) {
          try {
            // Add tile immediately regardless of media state
            setAgoraRemoteUsers(prev => {
              if (prev.find(u => u.uid === remoteUser.uid)) return prev
              return [...prev, { uid: remoteUser.uid }]
            })
            if (remoteUser.hasVideo) {
              await client.subscribe(remoteUser, "video")
              setAgoraRemoteUsers(prev => prev.map(u => u.uid === remoteUser.uid ? { ...u, videoTrack: remoteUser.videoTrack } : u))
            }
            if (remoteUser.hasAudio) {
              await client.subscribe(remoteUser, "audio")
              if (remoteUser.audioTrack) remoteUser.audioTrack.play()
              setAgoraRemoteUsers(prev => prev.map(u => u.uid === remoteUser.uid ? { ...u, audioTrack: remoteUser.audioTrack } : u))
            }
          } catch (error) {
            console.error("Failed to subscribe to existing user:", error)
          }
        }

      } catch (error) {
        console.error("Failed to initialize Agora:", error)
        globalInitStarted = false
        globalJoining = false
        globalJoined = false
        initStartedRef.current = false
        joiningRef.current = false
        joinedRef.current = false
        setIsAgoraInitialized(false)
        setIsAgoraInitializing(false)
      }
    }

    const timer = setTimeout(initAgora, 1000)

    return () => {
      clearTimeout(timer)
      const cleanupAgora = async () => {
        try {
          if (localAudioTrackRef.current) {
            localAudioTrackRef.current.close()
            localAudioTrackRef.current = null
            setLocalAudioTrack(null)
          }
          if (localVideoTrackRef.current) {
            localVideoTrackRef.current.close()
            localVideoTrackRef.current = null
            setLocalVideoTrack(null)
            setLocalVideoStream(null)
          }
          if (agoraClientRef.current) {
            try {
              if (agoraClientRef.current.connectionState !== 'DISCONNECTED') {
                await agoraClientRef.current.leave()
              }
            } catch (leaveError) {
              console.warn("Error leaving channel:", leaveError)
            }
            agoraClientRef.current = null
            setAgoraClient(null)
          }
          globalInitStarted = false
          globalJoining = false
          globalJoined = false
          initStartedRef.current = false
          joiningRef.current = false
          joinedRef.current = false
          setIsAgoraInitialized(false)
          setIsAgoraInitializing(false)
        } catch (error) {
          console.error("Error during Agora cleanup:", error)
        }
      }
      cleanupAgora()
    }
  }, [sessionId, user?.id, user?.role, hasCamera, hasMicrophone])

  // Handle camera and microphone controls
  const handleMicToggle = async () => {
    try {
      // Check if microphone is available
      if (hasMicrophone === false) {
        alert(`Microphone not available: ${microphoneError}`)
        return
      }

      if (isAgoraInitialized && AgoraRTC && agoraClientRef.current) {
        if (!localAudioTrackRef.current && !isMicOn) {
          // Create microphone track when turning ON
          const audioTrack = await AgoraRTC.createMicrophoneAudioTrack()
          localAudioTrackRef.current = audioTrack
          setLocalAudioTrack(audioTrack)
          if (agoraClientRef.current.connectionState === 'CONNECTED') {
            await agoraClientRef.current.publish([audioTrack])
            console.log("✅ Microphone track created and published")
          }
        } else if (localAudioTrackRef.current) {
          // Toggle existing track
          await localAudioTrackRef.current.setMuted(isMicOn)
          console.log("Microphone toggled via Agora:", !isMicOn)
        }
        setIsMicOn(!isMicOn)
      } else {
        // Fallback for non-Agora mode
        setIsMicOn(!isMicOn)
        console.log("Microphone toggled (fallback):", !isMicOn)
      }
    } catch (error) {
      console.error("Failed to toggle microphone:", error)
      // Fallback to state change only
      setIsMicOn(!isMicOn)
    }
  }

  const handleVideoToggle = async () => {
    try {
      // Check if camera is available
      if (hasCamera === false) {
        alert(`Camera not available: ${cameraError}`)
        return
      }

      if (isAgoraInitialized && AgoraRTC && agoraClientRef.current) {
        if (!localVideoTrackRef.current && !isVideoOn) {
          // Create camera track when turning ON
          const videoTrack = await AgoraRTC.createCameraVideoTrack()
          localVideoTrackRef.current = videoTrack
          setLocalVideoTrack(videoTrack)
          
          // Create MediaStream from track for preview
          if (videoTrack.getMediaStreamTrack) {
            const stream = new MediaStream([videoTrack.getMediaStreamTrack()])
            setLocalVideoStream(stream)
          }
          
          if (agoraClientRef.current.connectionState === 'CONNECTED') {
            await agoraClientRef.current.publish([videoTrack])
            console.log("✅ Camera track created and published")
          }
        } else if (localVideoTrackRef.current) {
          // Toggle existing track
          await localVideoTrackRef.current.setMuted(isVideoOn)
          console.log("Video toggled via Agora:", !isVideoOn)
        }
        setIsVideoOn(!isVideoOn)
      } else {
        // Fallback for non-Agora mode
        setIsVideoOn(!isVideoOn)
        console.log("Video toggled (fallback):", !isVideoOn)
      }
    } catch (error) {
      console.error("Failed to toggle video:", error)
      // Fallback to state change only
      setIsVideoOn(!isVideoOn)
    }
  }

  // Get local video stream for preview
  const getLocalVideoStream = async () => {
    try {
      if (isVideoOn) {
        // Check if camera is available
        if (hasCamera === false) {
          console.log("Camera not available:", cameraError)
          return
        }

        // Check if getUserMedia is supported
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          console.log("getUserMedia not supported")
          return
        }

        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: false 
        })
        setLocalVideoStream(stream)
      } else {
        if (localVideoStream) {
          localVideoStream.getTracks().forEach(track => track.stop())
          setLocalVideoStream(null)
        }
      }
    } catch (error: any) {
      console.error("Failed to get local video stream:", error)
      if (error.name === 'NotAllowedError') {
        console.log("Camera access denied")
        setCameraError("Camera access denied")
        setHasCamera(false)
      } else if (error.name === 'NotFoundError') {
        console.log("No camera found")
        setCameraError("No camera found")
        setHasCamera(false)
      }
    }
  }

  // Update local video stream when video toggle changes
  useEffect(() => {
    getLocalVideoStream()
  }, [isVideoOn])

  // Cleanup local video stream on unmount
  useEffect(() => {
    return () => {
      if (localVideoStream) {
        localVideoStream.getTracks().forEach(track => track.stop())
      }
    }
  }, [localVideoStream])

  const handleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        if (!agoraClient || !isAgoraInitialized || !AgoraRTC) {
          alert("Cannot share screen: session not fully connected yet")
          return
        }

        // Let Agora create the screen track — it handles getDisplayMedia internally.
        // Do NOT call getDisplayMedia separately; that causes a double permission prompt
        // and the second call gets PERMISSION_DENIED.
        const screenTrack = await AgoraRTC.createScreenVideoTrack({
          encoderConfig: { framerate: 15 },
        }, "disable")

        // Extract MediaStream from Agora track for local state
        const mediaStreamTrack = screenTrack.getMediaStreamTrack
          ? screenTrack.getMediaStreamTrack()
          : null
        const stream = mediaStreamTrack ? new MediaStream([mediaStreamTrack]) : null

        setScreenShareTrack(screenTrack)
        setScreenShareStream(stream)
        setIsScreenSharing(true)

        // Unpublish camera video and publish screen share
        if (localVideoTrack) {
          await agoraClient.unpublish([localVideoTrack])
        }
        await agoraClient.publish([screenTrack])

        // Signal students via socket so they can show the screen share layout
        const roomId = `live-session:${sessionId}`
        const rawSocket = (socketService as any).socket
        if (rawSocket?.emit) {
          rawSocket.emit('live:screen-share:start', { roomId, sessionId })
        }

        // Handle screen share end (user clicks browser 'Stop sharing' button)
        screenTrack.on('track-ended', async () => {
          try {
            await agoraClient.unpublish([screenTrack])
            screenTrack.close()
            if (localVideoTrack) {
              await agoraClient.publish([localVideoTrack])
            }
            setIsScreenSharing(false)
            setScreenShareStream(null)
            setScreenShareTrack(null)
            const rawSocket2 = (socketService as any).socket
            if (rawSocket2?.emit) {
              rawSocket2.emit('live:screen-share:stop', { roomId, sessionId })
            }
          } catch (error) {
            console.error("Error ending screen share:", error)
          }
        })

      } else {
        // Stop screen sharing
        if (screenShareStream) {
          screenShareStream.getTracks().forEach(track => track.stop())
          setScreenShareStream(null)
        }
        if (screenShareTrack) {
          try {
            await agoraClient?.unpublish([screenShareTrack])
            screenShareTrack.close()
          } catch {}
          setScreenShareTrack(null)
          if (localVideoTrack) {
            await agoraClient?.publish([localVideoTrack]).catch(() => {})
          }
        }
        setIsScreenSharing(false)
        const rawSocketStop = (socketService as any).socket
        if (rawSocketStop?.emit) {
          rawSocketStop.emit('live:screen-share:stop', { roomId: `live-session:${sessionId}`, sessionId })
        }
      }
    } catch (error: any) {
      // User cancelled the picker — not an error, just ignore silently
      const isCancelled = error?.name === 'NotAllowedError' ||
        error?.code === 'PERMISSION_DENIED' ||
        error?.message?.includes('Permission denied') ||
        error?.message?.includes('cancelled') ||
        error?.message?.includes('canceled')
      if (!isCancelled) {
        console.error("Screen sharing failed:", error)
        if (error?.name === 'NotFoundError') {
          alert("No screen sharing source found. Please try again.")
        } else {
          alert("Screen sharing failed. Please check your browser permissions and try again.")
        }
      }
      // Always ensure state is clean after any failure
      setIsScreenSharing(false)
      setScreenShareStream(null)
      setScreenShareTrack(null)
    }
  }

  const handleRecordingToggle = async () => {
    try {
      if (!isRecording) {
        // Start recording
        // TODO: Implement actual recording with Agora
        console.log("Recording started")
        setIsRecording(true)
        
        // Update session recording status in backend
        await apiClient.put(`/live-sessions/${sessionId}/status`, {
          isRecording: true
        })
      } else {
        // Stop recording
        // TODO: Stop Agora recording
        console.log("Recording stopped")
        setIsRecording(false)
        
        // Update session recording status in backend
        await apiClient.put(`/live-sessions/${sessionId}/status`, {
          isRecording: false
        })
      }
    } catch (error) {
      console.error("Recording toggle failed:", error)
      alert("Recording operation failed. Please try again.")
    }
  }

  // Handle participant management
  const handleMuteParticipant = async (participantId: string) => {
    try {
      // TODO: Implement actual API call when endpoint is ready
      console.log("Muting participant:", participantId)
      setParticipants(prev => 
        prev.map(p => p.id === participantId ? { ...p, isMuted: !p.isMuted } : p)
      )
    } catch (error) {
      console.error("Failed to mute participant:", error)
    }
  }

  const handlePinParticipant = async (participantId: string) => {
    try {
      // TODO: Implement actual API call when endpoint is ready
      console.log("Pinning participant:", participantId)
    } catch (error) {
      console.error("Failed to pin participant:", error)
    }
  }

  const handleRemoveParticipant = async (participantId: string) => {
    try {
      console.log("Removing participant:", participantId)
      // Call backend to eject participant
      await apiClient.delete(`/live-sessions/${sessionId}/participants/${participantId}`)
      setParticipants(prev => prev.filter(p => p.id !== participantId))
    } catch (error) {
      console.error("Failed to remove participant:", error)
    }
  }

  const handleEndForAll = async () => {
    try {
      if (!sessionId) return
      await apiClient.put(`/live-sessions/${sessionId}/status`, { status: 'COMPLETED' })
      // Navigate directly — no overlay for admin
      if (user?.role === 'ADMIN') router.push('/live-sessions')
      else router.push('/manager/sessions')
    } catch (error) {
      console.error("Failed to end session:", error)
    }
  }

  const handleRaiseHand = async () => {
    try {
      const newHandState = !isHandRaised
      setIsHandRaised(newHandState)
      
      // TODO: Implement actual API call when endpoint is ready
      console.log("Hand raised:", newHandState)
      
      // Update local participant state
      if (user?.id) {
        setParticipants(prev => 
          prev.map(p => p.id === user.id ? { ...p, hasHandRaised: newHandState } : p)
        )
      }
    } catch (error) {
      console.error("Failed to raise/lower hand:", error)
    }
  }

  const handleLowerHand = async (participantId: string) => {
    try {
      // TODO: Implement actual API call when endpoint is ready
      console.log("Lowering hand for participant:", participantId)
      
      // Update local participant state
      setParticipants(prev => 
        prev.map(p => p.id === participantId ? { ...p, hasHandRaised: false } : p)
      )
    } catch (error) {
      console.error("Failed to lower hand:", error)
    }
  }

  const handleLeaveSession = () => {
    // Admin/manager has no /leave endpoint — just navigate away
    if (user?.role === 'ADMIN') router.push('/live-sessions')
    else if (user?.role === 'SENIOR_MANAGER' || user?.role === 'JUNIOR_MANAGER') router.push('/manager/sessions')
    else router.push('/live')
  }

  const instructorName = session?.instructor
    ? `${session.instructor.firstName || ''} ${session.instructor.lastName || ''}`.trim()
    : 'Instructor'

  // Build a map: hashed numeric UID → participant info using same algorithm as Agora join
  const uidToParticipant = useMemo(() => {
    const map = new Map<number, { name: string; profilePicture?: string }>()
    participants.forEach(p => {
      let h = 0
      for (let i = 0; i < p.id.length; i++) {
        h = ((h << 5) - h) + p.id.charCodeAt(i)
        h = h & h
      }
      const uid = (Math.abs(h) % 2147483646) + 1
      map.set(uid, { name: p.name, profilePicture: p.profilePicture })
    })
    return map
  }, [participants])

  // Enrich agoraRemoteUsers with name/profilePicture resolved from DB participants
  const enrichedRemoteUsers = useMemo(() =>
    agoraRemoteUsers.map(u => ({
      ...u,
      name: u.name || uidToParticipant.get(u.uid)?.name || `User ${u.uid}`,
      profilePicture: u.profilePicture || uidToParticipant.get(u.uid)?.profilePicture,
    })),
    [agoraRemoteUsers, uidToParticipant]
  )

  const adminDisplayName = user
    ? `${(user as any).firstName || ''} ${(user as any).lastName || ''}`.trim() || 'Host'
    : 'Host'

  const adminProfilePicture = (user as any)?.profilePicture || (user as any)?.profileImage || undefined

  const handleGoToSessions = () => {
    if (user?.role === 'ADMIN') router.push('/live-sessions')
    else router.push('/manager/sessions')
  }

  if (loading) {
    return (
      <div className="h-screen w-screen bg-[#202124] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white/40 mx-auto mb-4" />
          <p className="text-white/60 text-sm">Chargement de la session...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="h-screen w-screen bg-[#202124] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white/60 mb-4 text-sm">Session introuvable</p>
          <button
            onClick={handleGoToSessions}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white rounded-full font-medium transition-colors text-sm"
          >
            Retour aux sessions
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen w-screen bg-[#202124] overflow-hidden relative flex flex-col">

      {/* Floating top bar */}
      <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-white font-medium text-sm">{session.title}</span>
          <span className="text-white/50 text-xs hidden sm:inline">· {instructorName}</span>
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          {session.isRecording && (
            <span className="flex items-center gap-1.5 text-xs text-red-400 bg-black/40 rounded-full px-2.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
              REC
            </span>
          )}
          <span className="text-xs text-white/60 bg-black/40 rounded-full px-2.5 py-1">
            {agoraRemoteUsers.length + 1} in call
          </span>
        </div>
      </div>

      {/* Video grid — fills entire screen */}
      <div className="flex-1 min-h-0">
        <VideoGrid
          remoteUsers={enrichedRemoteUsers}
          localStream={localVideoStream}
          localVideoTrack={localVideoTrackRef.current}
          isVideoOn={isVideoOn}
          isScreenSharing={isScreenSharing}
          screenShareStream={screenShareStream}
          screenShareTrack={screenShareTrack}
          adminName={adminDisplayName}
          adminProfilePicture={adminProfilePicture}
        />
      </div>

      {/* Chat panel — absolute overlay, identical to student */}
      {isChatOpen && (
        <div className="absolute top-20 right-0 bottom-[88px] w-[460px] z-30 p-3">
          <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl">
            <ChatPanel
              onClose={() => setIsChatOpen(false)}
              messages={chatMessages}
              currentUserId={user?.id}
              onSendMessage={handleSendMessage}
              isConnected={isConnected}
            />
          </div>
        </div>
      )}

      {/* Participants panel — absolute overlay, dark style matching student */}
      {isParticipantsOpen && (
        <div className="absolute top-20 right-0 bottom-[88px] w-[460px] z-30 p-3">
          <div className="w-full h-full rounded-2xl bg-[#2d2d2d] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
              <span className="text-white font-semibold text-sm">People ({participants.length + 1})</span>
              <button onClick={() => setIsParticipantsOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {/* Self (admin) entry */}
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5">
                {adminProfilePicture ? (
                  <img src={adminProfilePicture} alt={adminDisplayName} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#1a73e8] flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {adminDisplayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <span className="text-white text-sm font-medium block truncate">{adminDisplayName}</span>
                  <span className="text-[10px] text-white/40">You · Admin</span>
                </div>
              </div>
              {/* All other participants */}
              {participants.map((p) => {
                const isHost = p.role === 'ADMIN' || p.role === 'SENIOR_MANAGER' || p.role === 'JUNIOR_MANAGER'
                const roleLabel = p.role === 'ADMIN' ? 'Admin' : p.role === 'SENIOR_MANAGER' || p.role === 'JUNIOR_MANAGER' ? 'Instructor' : 'Student'
                const avatarColor = isHost ? 'bg-[#1a73e8]' : 'bg-[#0f9d58]'
                return (
                  <div key={p.id} className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5">
                    {p.profilePicture ? (
                      <img src={p.profilePicture} alt={p.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className={`w-12 h-12 rounded-full ${avatarColor} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}>
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="text-white text-sm font-medium block truncate">{p.name}</span>
                      <span className="text-[10px] text-white/40">{roleLabel}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {p.isMuted && <MicOff className="w-3.5 h-3.5 text-white/40" />}
                      {p.hasHandRaised && <span className="text-xs">&#9995;</span>}
                      {!isHost && (
                        <button
                          onClick={() => handleRemoveParticipant(p.id)}
                          title="Kick participant"
                          className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-colors"
                        >
                          <UserX className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bottom pill control bar — identical style to student */}
      <div className="absolute bottom-0 inset-x-0 z-20 flex items-center justify-center px-4 py-4 bg-gradient-to-t from-black/70 to-transparent">
        <div className="flex items-center gap-2">

          {/* Mic */}
          <button
            onClick={handleMicToggle}
            title={isMicOn ? 'Mute' : 'Unmute'}
            className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isMicOn
                ? 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
          >
            {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            {hasMicrophone === false && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-yellow-400 rounded-full text-black text-[8px] flex items-center justify-center font-bold">!</span>
            )}
          </button>

          {/* Camera */}
          <button
            onClick={handleVideoToggle}
            title={isVideoOn ? 'Stop video' : 'Start video'}
            className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isVideoOn
                ? 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
                : 'bg-[#ea4335] hover:bg-[#d93025] text-white'
            }`}
          >
            {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
            {hasCamera === false && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-yellow-400 rounded-full text-black text-[8px] flex items-center justify-center font-bold">!</span>
            )}
          </button>

          {/* Screen share — admin/manager only */}
          <button
            onClick={handleScreenShare}
            title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isScreenSharing
                ? 'bg-[#1a73e8] hover:bg-[#1557b0] text-white'
                : 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
            }`}
          >
            <MonitorUp className="w-5 h-5" />
          </button>

          {/* Record — admin/manager only */}
          <button
            onClick={handleRecordingToggle}
            title={isRecording ? 'Stop recording' : 'Start recording'}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isRecording
                ? 'bg-[#ea4335] hover:bg-[#d93025] text-white'
                : 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
            }`}
          >
            <Circle className={`w-4 h-4 ${isRecording ? 'fill-current' : ''}`} />
          </button>

          {/* Raise hand */}
          <button
            onClick={handleRaiseHand}
            title={isHandRaised ? 'Lower hand' : 'Raise hand'}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isHandRaised
                ? 'bg-[#ffa500] hover:bg-[#e69400] text-white'
                : 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
            }`}
          >
            <Hand className="w-5 h-5" />
          </button>

          {/* Chat */}
          <button
            onClick={() => { setIsChatOpen(!isChatOpen); setIsParticipantsOpen(false) }}
            title="Chat"
            className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isChatOpen
                ? 'bg-white/20 text-white'
                : 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            {unreadMessages > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#ea4335] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                {unreadMessages}
              </span>
            )}
          </button>

          {/* People */}
          <button
            onClick={() => { setIsParticipantsOpen(!isParticipantsOpen); setIsChatOpen(false) }}
            title="People"
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-150 shadow-lg ${
              isParticipantsOpen
                ? 'bg-white/20 text-white'
                : 'bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white'
            }`}
          >
            <Users className="w-5 h-5" />
          </button>

          {/* Divider */}
          <div className="w-px h-8 bg-white/20 mx-1" />

          {/* End for all — admin/manager only */}
          {user?.role !== 'STUDENT' && (
            <button
              onClick={handleEndForAll}
              title="End for all"
              className="flex items-center gap-2 h-14 px-5 rounded-full bg-[#ea4335] hover:bg-[#d93025] text-white transition-all duration-150 shadow-lg text-sm font-medium"
            >
              <PhoneOff className="w-5 h-5" />
              <span className="hidden sm:inline">Terminer</span>
            </button>
          )}

          {/* Leave — only for student role; admin/manager uses Terminer instead */}
          {user?.role === 'STUDENT' && (
            <button
              onClick={() => {
                handleLeaveSession()
                setCallState('left')
              }}
              title="Leave call"
              className="w-14 h-14 rounded-full bg-[#ea4335] hover:bg-[#d93025] text-white flex items-center justify-center transition-all duration-150 shadow-lg"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          )}

        </div>
      </div>

      {/* Call state overlay — identical to student */}
      {callState !== 'in-call' && (
        <div className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center">
          <div className="text-center max-w-md px-6">
            <div className="mb-6 flex justify-center">
              {callState === 'left' && (
                <div className="w-20 h-20 rounded-full bg-[#3c3c3c] flex items-center justify-center">
                  <LogIn className="w-10 h-10 text-white" />
                </div>
              )}
              {callState === 'ended' && (
                <div className="w-20 h-20 rounded-full bg-[#1a73e8] flex items-center justify-center">
                  <XCircle className="w-10 h-10 text-white" />
                </div>
              )}
            </div>
            <h2 className="text-white text-2xl font-semibold mb-2">
              {callState === 'left' && 'Vous avez quitte la session'}
              {callState === 'ended' && 'Session terminee'}
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
              {callState === 'left' && (
                <button
                  onClick={() => setCallState('in-call')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#1a73e8] hover:bg-[#1557b0] text-white rounded-full font-medium transition-colors"
                >
                  <LogIn className="w-5 h-5" />
                  Rejoindre
                </button>
              )}
              <button
                onClick={handleGoToSessions}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#3c3c3c] hover:bg-[#4a4a4a] text-white rounded-full font-medium transition-colors"
              >
                Retour aux sessions
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
