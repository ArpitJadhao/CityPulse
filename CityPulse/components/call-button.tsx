"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Phone, PhoneOff, Mic, MicOff } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

interface CallButtonProps {
  user: any
  className?: string
}

export function CallButton({ user, className }: CallButtonProps) {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [callStartTime, setCallStartTime] = useState<Date | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isCallActive && callStartTime) {
      interval = setInterval(() => {
        const now = new Date()
        const duration = Math.floor((now.getTime() - callStartTime.getTime()) / 1000)
        setCallDuration(duration)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isCallActive, callStartTime])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartCall = async () => {
    try {
      // Initialize VAPI call
      const response = await fetch('/api/call/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          userEmail: user.email,
          userName: user.user_metadata?.full_name || 'User'
        }),
      })

      if (response.ok) {
        setIsCallActive(true)
        setCallStartTime(new Date())
        setCallDuration(0)
        toast({
          title: "Call Started",
          description: "You're now connected to Alex from CityPulse. How can we help you today?",
        })
      } else {
        throw new Error('Failed to start call')
      }
    } catch (error) {
      console.error('Error starting call:', error)
      toast({
        title: "Call Failed",
        description: "Unable to start call. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleEndCall = async () => {
    try {
      await fetch('/api/call/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          duration: callDuration
        }),
      })

      setIsCallActive(false)
      setCallStartTime(null)
      setCallDuration(0)
      toast({
        title: "Call Ended",
        description: "Thank you for calling CityPulse. Have a great day!",
      })
    } catch (error) {
      console.error('Error ending call:', error)
    }
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    // Here you would implement actual mute functionality with VAPI
  }

  if (isCallActive) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Badge variant="destructive" className="animate-pulse">
          {formatDuration(callDuration)}
        </Badge>
        
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMute}
          className={isMuted ? "bg-red-50 border-red-200" : ""}
        >
          {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>

        <Button
          variant="destructive"
          size="sm"
          onClick={handleEndCall}
          className="bg-red-600 hover:bg-red-700"
        >
          <PhoneOff className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <Button
      onClick={handleStartCall}
      className={`bg-green-600 hover:bg-green-700 text-white ${className}`}
      size="sm"
    >
      <Phone className="h-4 w-4 mr-2" />
      Call Alex
    </Button>
  )
}
