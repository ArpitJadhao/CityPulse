// VAPI Configuration for CityPulse Voice Assistant (Alex)
export const VAPI_CONFIG = {
  // Alex's Assistant Configuration
  ASSISTANT: {
    id: "92250992-0dc8-49e2-8200-63fae7d7e622",
    orgId: "fdcf4ede-e865-4d83-9ba0-a262873dd951",
    name: "Alex",
    voice: {
      voiceId: "Harry",
      provider: "vapi"
    },
    model: {
      model: "gpt-4o",
      provider: "openai"
    },
    transcriber: {
      model: "nova-3",
      language: "multi",
      provider: "deepgram"
    },
    backgroundSound: "office",
    firstMessage: "Hi there, this is Alex from CityPulse customer support. How can I help you today?",
    voicemailMessage: "Hello, this is Alex from CityPulse customer support. I'm sorry we missed your call. Please call us back so we can help resolve your issue.",
    endCallMessage: "Thank you for choosing CityPulse. I'm glad I could help you today. Have a great day!"
  },

  // VAPI API Configuration
  API: {
    baseUrl: process.env.VAPI_API_URL || "https://api.vapi.ai",
    apiKey: process.env.VAPI_API_KEY || "",
    webhookUrl: process.env.VAPI_WEBHOOK_URL || "",
  },

  // Call Configuration
  CALL: {
    maxDuration: 300, // 5 minutes in seconds
    autoEndAfterInactivity: 60, // 1 minute in seconds
    enableRecording: false, // Set to true if you want to record calls
    enableTranscription: true,
    enableSentimentAnalysis: true,
  },

  // Features Alex can help with
  CAPABILITIES: [
    "Report Issues",
    "Check Credits", 
    "Map Navigation",
    "App Support",
    "Project Updates",
    "General Questions"
  ],

  // Quick Actions for common queries
  QUICK_ACTIONS: [
    {
      label: "Report Issue",
      message: "I need help reporting an issue",
      category: "reporting"
    },
    {
      label: "Check Credits", 
      message: "How do I check my credits?",
      category: "credits"
    },
    {
      label: "Map Help",
      message: "Help with the map",
      category: "navigation"
    },
    {
      label: "App Login",
      message: "I'm having trouble logging in",
      category: "support"
    },
    {
      label: "Photo Upload",
      message: "How do I upload photos?",
      category: "support"
    }
  ],

  // Emergency handling
  EMERGENCY: {
    keywords: ["emergency", "fire", "crime", "injury", "accident", "urgent"],
    redirectMessage: "This sounds like an emergency. Please call your local emergency services immediately. For non-emergency city issues, I'm here to help.",
    emergencyNumbers: {
      police: "100",
      fire: "101", 
      ambulance: "102"
    }
  },

  // Call flow configuration
  CALL_FLOW: {
    greeting: {
      message: "Hi there, this is Alex from CityPulse customer support. How can I help you today?",
      waitForResponse: true
    },
    confirmation: {
      enabled: true,
      message: "Let me confirm what I understand. You're saying...",
      askForConfirmation: true
    },
    escalation: {
      enabled: true,
      threshold: 3, // Escalate after 3 failed attempts
      message: "I'm having trouble understanding. Let me connect you with our human support team.",
      fallbackToHuman: true
    }
  }
}

// VAPI API endpoints
export const VAPI_ENDPOINTS = {
  ASSISTANTS: "/assistants",
  CALLS: "/calls",
  WEBHOOKS: "/webhooks",
  ANALYTICS: "/analytics"
}

// Call status constants
export const CALL_STATUS = {
  INITIATED: "initiated",
  CONNECTING: "connecting", 
  CONNECTED: "connected",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  FAILED: "failed",
  MISSED: "missed"
}

// Call types
export const CALL_TYPES = {
  INBOUND: "inbound",
  OUTBOUND: "outbound"
}

// Utility functions
export const formatCallDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export const isEmergencyCall = (transcript: string): boolean => {
  const emergencyKeywords = VAPI_CONFIG.EMERGENCY.keywords
  return emergencyKeywords.some(keyword => 
    transcript.toLowerCase().includes(keyword.toLowerCase())
  )
}

export const getCallCategory = (transcript: string): string => {
  const categories = {
    reporting: ["report", "issue", "problem", "pothole", "hazard"],
    credits: ["credit", "reward", "points", "balance"],
    navigation: ["map", "location", "where", "find"],
    support: ["help", "login", "upload", "photo", "app"],
    general: ["what", "how", "when", "why"]
  }

  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(keyword => transcript.toLowerCase().includes(keyword))) {
      return category
    }
  }
  
  return "general"
}
