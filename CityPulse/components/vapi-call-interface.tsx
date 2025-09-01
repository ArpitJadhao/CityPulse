"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Phone, PhoneOff, Mic, MicOff, Volume2, VolumeX, MessageCircle, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface VapiCallInterfaceProps {
  isOpen: boolean
  onClose: () => void
  user: any
}

export function VapiCallInterface({ isOpen, onClose, user }: VapiCallInterfaceProps) {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isSpeakerOn, setIsSpeakerOn] = useState(true)
  const [callDuration, setCallDuration] = useState(0)
  const [callStartTime, setCallStartTime] = useState<Date | null>(null)
  const [transcript, setTranscript] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const durationInterval = useRef<NodeJS.Timeout>()

  useEffect(() => {
    if (isCallActive && callStartTime) {
      durationInterval.current = setInterval(() => {
        const now = new Date()
        const duration = Math.floor((now.getTime() - callStartTime.getTime()) / 1000)
        setCallDuration(duration)
      }, 1000)
    }
    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current)
      }
    }
  }, [isCallActive, callStartTime])

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleStartCall = async () => {
    setIsLoading(true)
    try {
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
        setTranscript([])
        toast({
          title: "Call Started",
          description: "You're now connected to Alex from CityPulse. How can we help you today?",
        })
        
        // Simulate Alex's greeting
        setTimeout(() => {
          setTranscript(prev => [...prev, "Alex: Hi there, this is Alex from CityPulse customer support. How can I help you today?"])
        }, 1000)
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
    } finally {
      setIsLoading(false)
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
      setTranscript([])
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
    toast({
      title: isMuted ? "Microphone Enabled" : "Microphone Muted",
      description: isMuted ? "Your microphone is now active" : "Your microphone is now muted",
    })
  }

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn)
    // Here you would implement actual speaker functionality with VAPI
    toast({
      title: isSpeakerOn ? "Speaker Disabled" : "Speaker Enabled",
      description: isSpeakerOn ? "Speaker is now off" : "Speaker is now on",
    })
  }

  const addUserMessage = (message: string) => {
    setTranscript(prev => [...prev, `You: ${message}`])
    // Simulate Alex's response (in real implementation, this would come from VAPI)
    setTimeout(() => {
      const responses = [
        "I understand. Let me help you with that.",
        "Got it. I'll assist you with this issue.",
        "I see what you mean. Let me guide you through this.",
        "That makes sense. Here's what we can do about it."
      ]
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]
      setTranscript(prev => [...prev, `Alex: ${randomResponse}`])
    }, 1000)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md bg-white">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-lg">A</span>
              </div>
              <div>
                <h2 className="text-lg font-semibold">Alex - CityPulse</h2>
                <p className="text-sm text-gray-600">Voice Assistant</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Call Status */}
          {isCallActive && (
            <div className="text-center mb-6">
              <Badge variant="default" className="mb-2">
                {formatDuration(callDuration)}
              </Badge>
              <p className="text-sm text-gray-600">Call in progress...</p>
            </div>
          )}

          {/* Transcript */}
          <div className="h-64 overflow-y-auto border rounded-lg p-3 mb-6 bg-gray-50">
            {transcript.length === 0 ? (
              <p className="text-gray-500 text-center text-sm">
                {isCallActive ? "Start talking to Alex..." : "Click 'Start Call' to begin"}
              </p>
            ) : (
              transcript.map((message, index) => (
                <div key={index} className="mb-2">
                  <p className="text-sm">{message}</p>
                </div>
              ))
            )}
          </div>

          {/* Quick Actions */}
          {isCallActive && (
            <div className="grid grid-cols-3 gap-2 mb-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => addUserMessage("I need help reporting an issue")}
                className="text-xs"
              >
                Report Issue
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addUserMessage("How do I check my credits?")}
                className="text-xs"
              >
                Check Credits
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => addUserMessage("Help with the map")}
                className="text-xs"
              >
                Map Help
              </Button>
            </div>
          )}

          {/* Call Controls */}
          <div className="flex items-center justify-center space-x-4">
            {!isCallActive ? (
              <Button
                onClick={handleStartCall}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white w-16 h-16 rounded-full"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <Phone className="h-6 w-6" />
                )}
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleMute}
                  className={isMuted ? "bg-red-50 border-red-200" : ""}
                >
                  {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleSpeaker}
                  className={!isSpeakerOn ? "bg-gray-50" : ""}
                >
                  {isSpeakerOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleEndCall}
                  className="bg-red-600 hover:bg-red-700"
                >
                  <PhoneOff className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>

          {/* Call Info */}
          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              {isCallActive 
                ? "Alex can help you report issues, check credits, and get support"
                : "Get instant help from Alex, your CityPulse voice assistant"
              }
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
