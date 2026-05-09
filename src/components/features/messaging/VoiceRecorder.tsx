"use client"

import { useEffect, useRef, useState } from "react"
import { Mic, Square } from "lucide-react"
import { Button } from "@/components/ui/button"

type Props = {
  onSendVoiceMessage: (audioBlob: Blob) => void | Promise<void>
  disabled?: boolean
}

export default function VoiceRecorder({ onSendVoiceMessage, disabled }: Props) {
  const [recording, setRecording] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<BlobPart[]>([])

  const cleanupStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) track.stop()
      streamRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      try {
        mediaRecorderRef.current?.stop()
      } catch {}
      cleanupStream()
    }
  }, [])

  const startRecording = async () => {
    if (disabled || recording) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      chunksRef.current = []

      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data)
      }

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" })
        chunksRef.current = []
        cleanupStream()
        setRecording(false)
        if (blob.size > 0) {
          await onSendVoiceMessage(blob)
        }
      }

      recorder.start()
      setRecording(true)
    } catch {
      cleanupStream()
      setRecording(false)
    }
  }

  const stopRecording = () => {
    if (!recording) return
    try {
      mediaRecorderRef.current?.stop()
    } catch {
      cleanupStream()
      setRecording(false)
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="rounded-full h-8 w-8 p-0 hover:bg-[hsl(var(--card))] disabled:opacity-50"
      disabled={disabled}
      onClick={recording ? stopRecording : startRecording}
      title={recording ? "Stop recording" : "Record voice message"}
    >
      {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </Button>
  )
}

