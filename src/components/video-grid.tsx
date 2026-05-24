"use client"

import React, { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface AgoraRemoteUser {
  uid: number
  videoTrack?: any
  audioTrack?: any
  name?: string
  profilePicture?: string
  hasHandRaised?: boolean
}

interface VideoGridProps {
  localStream?: MediaStream | null
  localVideoTrack?: any
  remoteUsers: AgoraRemoteUser[]
  isVideoOn?: boolean
  isScreenSharing?: boolean
  screenShareStream?: MediaStream | null
  screenShareTrack?: any
  adminName?: string
  adminProfilePicture?: string
  className?: string
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function gridLayout(count: number) {
  if (count === 1) return 'grid-cols-1 grid-rows-1'
  if (count === 2) return 'grid-cols-2 grid-rows-1'
  if (count === 3) return 'grid-cols-3 grid-rows-1'
  if (count === 4) return 'grid-cols-2 grid-rows-2'
  if (count <= 6) return 'grid-cols-3 grid-rows-2'
  return 'grid-cols-3 grid-rows-3'
}

function Tile({
  name,
  isLocal,
  videoStream,
  agoraVideoTrack,
  profilePicture,
  hasHandRaised,
  avatarColor = 'bg-blue-700',
}: {
  name: string
  isLocal?: boolean
  videoStream?: MediaStream | null
  agoraVideoTrack?: any
  profilePicture?: string
  hasHandRaised?: boolean
  avatarColor?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const agoraRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (videoRef.current && videoStream) {
      videoRef.current.srcObject = videoStream
      videoRef.current.play().catch(() => {})
    }
  }, [videoStream])

  useEffect(() => {
    const container = agoraRef.current
    if (!container) return
    if (agoraVideoTrack) {
      try { agoraVideoTrack.stop() } catch {}
      agoraVideoTrack.play(container)
      return () => { try { agoraVideoTrack.stop() } catch {} }
    }
  }, [agoraVideoTrack])

  const initials = getInitials(name || 'A')
  const hasAgoraVideo = !!agoraVideoTrack
  const hasLocalVideo = !hasAgoraVideo && !!videoStream

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-[#1e1e1e]">
      {/* Stable Agora container — always in DOM, hidden when no track */}
      <div ref={agoraRef} className="w-full h-full" style={{ display: hasAgoraVideo ? 'block' : 'none' }} />
      {hasLocalVideo ? (
        <video ref={videoRef} autoPlay playsInline muted={isLocal} className="w-full h-full object-cover" />
      ) : !hasAgoraVideo ? (
        <div className="absolute inset-0 flex items-center justify-center">
          {profilePicture ? (
            <img src={profilePicture} alt={name} className="w-20 h-20 rounded-full object-cover" />
          ) : (
            <div className={cn("w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-semibold select-none", avatarColor)}>
              {initials}
            </div>
          )}
        </div>
      ) : null}
      <div className="absolute bottom-3 left-3 flex items-center gap-2">
        <span className="text-white text-[13px] font-medium bg-black/50 px-2 py-1 rounded-md">
          {isLocal ? `${name} (Vous)` : name}
        </span>
        {hasHandRaised && (
          <div className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-sm">
            &#9995;
          </div>
        )}
      </div>
    </div>
  )
}

function ScreenSharePanel({ stream, track }: { stream?: MediaStream | null; track?: any }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const agoraRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
      videoRef.current.play().catch(() => {})
    }
  }, [stream])

  useEffect(() => {
    const container = agoraRef.current
    if (!container || !track) return
    try { track.stop() } catch {}
    track.play(container)
    return () => { try { track.stop() } catch {} }
  }, [track])

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black">
      <div
        ref={agoraRef}
        className="w-full h-full"
        style={{ display: track ? 'block' : 'none' }}
      />
      {!track && stream && (
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-contain" />
      )}
      <div className="absolute top-3 left-3 flex items-center gap-2 bg-[#1a73e8] text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow">
        Partage d'ecran
      </div>
    </div>
  )
}

function ParticipantTileWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full flex-shrink-0" style={{ paddingBottom: '56.25%' }}>
      <div className="absolute inset-0">{children}</div>
    </div>
  )
}

export function VideoGrid({
  localStream,
  remoteUsers,
  isVideoOn,
  isScreenSharing,
  screenShareStream,
  screenShareTrack,
  adminName,
  adminProfilePicture,
  className,
}: VideoGridProps) {
  const count = 1 + remoteUsers.length
  const hasScreenShare = isScreenSharing && (screenShareStream || screenShareTrack)

  const localTile = (
    <Tile
      name={adminName || 'Vous'}
      isLocal
      videoStream={isVideoOn ? localStream : null}
      profilePicture={adminProfilePicture}
      avatarColor="bg-blue-700"
    />
  )

  // Google Meet layout: screen share ~65% left + scrollable participant strip right
  if (hasScreenShare) {
    return (
      <div className={cn("w-full h-full bg-[#111] flex gap-2 p-3", className)}>
        {/* Main screen share area — 65% width */}
        <div className="h-full" style={{ width: '65%', flexShrink: 0 }}>
          <ScreenSharePanel stream={screenShareStream} track={screenShareTrack} />
        </div>

        {/* Participant strip — remaining 35%, scrollable, handles 60+ students */}
        <div className="flex-1 min-w-0 h-full flex flex-col gap-2 overflow-y-auto pr-1">
          <ParticipantTileWrapper>{localTile}</ParticipantTileWrapper>
          {remoteUsers.map(u => (
            <ParticipantTileWrapper key={u.uid}>
              <Tile
                name={u.name || `User ${u.uid}`}
                agoraVideoTrack={u.videoTrack}
                profilePicture={u.profilePicture}
                hasHandRaised={u.hasHandRaised}
              />
            </ParticipantTileWrapper>
          ))}
        </div>
      </div>
    )
  }

  if (count === 1) {
    return (
      <div className={cn("w-full h-full bg-[#111] flex items-center justify-center p-4", className)}>
        <div className="w-full max-w-3xl">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <div className="absolute inset-0">{localTile}</div>
          </div>
        </div>
      </div>
    )
  }

  if (count === 2) {
    return (
      <div className={cn("w-full h-full bg-[#111] flex items-center justify-center gap-3 p-4", className)}>
        <div className="flex-1 min-w-0">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <div className="absolute inset-0">{localTile}</div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <div className="absolute inset-0">
              <Tile
                name={remoteUsers[0].name || `User ${remoteUsers[0].uid}`}
                agoraVideoTrack={remoteUsers[0].videoTrack}
                profilePicture={remoteUsers[0].profilePicture}
                hasHandRaised={remoteUsers[0].hasHandRaised}
              />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("w-full h-full bg-[#111] flex items-center justify-center p-3", className)}>
      <div className={cn("grid gap-3 w-full", gridLayout(count))}>
        <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
          <div className="absolute inset-0">{localTile}</div>
        </div>
        {remoteUsers.map(u => (
          <div key={u.uid} className="relative w-full" style={{ paddingBottom: '56.25%' }}>
            <div className="absolute inset-0">
              <Tile
                name={u.name || `User ${u.uid}`}
                agoraVideoTrack={u.videoTrack}
                profilePicture={u.profilePicture}
                hasHandRaised={u.hasHandRaised}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
