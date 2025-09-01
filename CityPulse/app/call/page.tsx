"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { redirect } from "next/navigation"
import { VapiCallInterface } from "@/components/vapi-call-interface"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Phone, MessageCircle, Headphones, Clock, Star } from "lucide-react"
import Link from "next/link"

export default function CallPage() {
  const [user, setUser] = useState<any>(null)
  const [isCallOpen, setIsCallOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        redirect("/auth/login")
      }
      
      setUser(user)
      setIsLoading(false)
    }

    checkUser()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/" className="text-blue-600 hover:text-blue-700">
                ← Back to Dashboard
              </Link>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="h-5 w-5 text-blue-600" />
              <h1 className="text-xl font-semibold">Call Alex</h1>
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-3xl">A</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Talk to Alex, Your CityPulse Assistant
            </h1>
            <p className="text-lg text-gray-600 mb-6">
              Get instant help with reporting issues, checking credits, and navigating the app
            </p>
            
            {/* Direct Call Number */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-700 mb-2">Prefer to call directly?</p>
              <a 
                href="tel:+19284476964" 
                className="text-2xl font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                +1 (928) 447-6964
              </a>
            </div>
            
            <Button
              onClick={() => setIsCallOpen(true)}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
            >
              <Phone className="h-5 w-5 mr-2" />
              Start Call
            </Button>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="p-6 text-center">
              <MessageCircle className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Voice Support</h3>
              <p className="text-gray-600">
                Speak naturally with Alex using your voice. No typing required.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <Headphones className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">24/7 Available</h3>
              <p className="text-gray-600">
                Get help anytime, anywhere. Alex is always ready to assist you.
              </p>
            </Card>

            <Card className="p-6 text-center">
              <Star className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Smart Assistance</h3>
              <p className="text-gray-600">
                AI-powered help for all your CityPulse questions and issues.
              </p>
            </Card>
          </div>

          {/* What Alex Can Help With */}
          <Card className="p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">What Alex Can Help You With</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Report Issues</h4>
                    <p className="text-sm text-gray-600">Get help reporting potholes, hazards, and infrastructure problems</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Check Credits</h4>
                    <p className="text-sm text-gray-600">Learn about your Citizen Credits balance and redemption options</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Map Navigation</h4>
                    <p className="text-sm text-gray-600">Get help using the interactive city map and viewing reports</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">App Support</h4>
                    <p className="text-sm text-gray-600">Troubleshoot login issues, photo uploads, and app features</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">Project Updates</h4>
                    <p className="text-sm text-gray-600">Learn about ongoing city projects and infrastructure updates</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-medium">General Questions</h4>
                    <p className="text-sm text-gray-600">Ask anything about CityPulse and how it works</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Call Tips */}
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Tips for the Best Call Experience</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2 text-green-700">Before You Call</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Find a quiet environment</li>
                  <li>• Have your issue details ready</li>
                  <li>• Ensure your microphone is working</li>
                  <li>• Have the app open if needed</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium mb-2 text-blue-700">During the Call</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Speak clearly and naturally</li>
                  <li>• Ask one question at a time</li>
                  <li>• Use the quick action buttons if needed</li>
                  <li>• Let Alex finish speaking before responding</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* Call Interface Modal */}
      <VapiCallInterface
        isOpen={isCallOpen}
        onClose={() => setIsCallOpen(false)}
        user={user}
      />
    </div>
  )
}
