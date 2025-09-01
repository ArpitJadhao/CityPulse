import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "")

const SYSTEM_PROMPT = `You are a helpful support assistant for CityPulse, a civic engagement app where citizens report infrastructure issues and earn credits for community participation.

Key features of CityPulse:
- Users can report issues like potholes, broken streetlights, graffiti, etc.
- Users earn credits: +10 for reporting, +2 per photo, +1 for voting
- Credits can be redeemed for rewards like gift cards and city merchandise
- Reports go through stages: Pending → In Progress → Resolved/Rejected
- Users can upload up to 5 photos per report
- Interactive map shows all reports and city projects
- Users can vote on reports to show support

Guidelines:
- Be helpful, friendly, and concise
- Focus on CityPulse features and functionality
- If asked about technical issues, suggest contacting support
- Encourage civic engagement and community participation
- Keep responses under 200 words when possible
- Use bullet points for lists and instructions

Contact info for escalation:
- Email: support@citypulse.com
- Phone: (555) 123-4567`

// Fallback responses for when AI is unavailable
const FALLBACK_RESPONSES = {
  "How to report an issue?": "To report an issue:\n1. Go to the Reports section\n2. Click 'New Report'\n3. Select issue type\n4. Add location on map\n5. Upload photos (optional)\n6. Submit and earn credits!",
  "How do credits work?": "Credits are earned through:\n• +10 for each report submitted\n• +2 for each photo uploaded\n• +1 for voting on reports\n\nRedeem credits for rewards like gift cards and city merchandise!",
  "How to upload photos?": "When creating a report:\n1. Click the camera icon\n2. Select up to 5 photos\n3. Photos help city workers understand the issue\n4. Each photo adds +2 credits to your total",
  "What are the report statuses?": "Report statuses:\n• Pending: Under review\n• In Progress: City workers assigned\n• Resolved: Issue fixed\n• Rejected: Issue not actionable",
  "How to contact support?": "Contact support via:\n• Email: support@citypulse.com\n• Phone: (555) 123-4567\n• Help Center: Available in app",
  "What rewards can I redeem?": "Available rewards:\n• Coffee gift cards\n• City merchandise\n• Priority badges\n• Local business vouchers\n\nCheck the Credits section for current offers!",
  "How does the voting system work?": "Voting system:\n• Vote on reports to show support\n• Each vote earns +1 credit\n• Popular reports get priority\n• Help identify community priorities",
  "Can I edit my reports?": "Currently, reports cannot be edited after submission. If you need to make changes, please contact support at support@citypulse.com"
}

const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function checkRateLimit(identifier: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 10 // 10 requests per minute

  const current = rateLimitMap.get(identifier)

  if (!current || now > current.resetTime) {
    rateLimitMap.set(identifier, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (current.count >= maxRequests) {
    return false
  }

  current.count++
  return true
}

// Simple keyword matching for fallback responses
function getFallbackResponse(message: string): string | null {
  const lowerMessage = message.toLowerCase()
  
  // Direct matches first
  for (const [question, answer] of Object.entries(FALLBACK_RESPONSES)) {
    if (lowerMessage.includes(question.toLowerCase().replace("?", "").replace("how to", "").replace("how do", "").replace("what are", "").replace("can i", ""))) {
      return answer
    }
  }
  
  // Keyword-based matching for common topics
  if (lowerMessage.includes("report") || lowerMessage.includes("issue") || lowerMessage.includes("problem")) {
    return "To report an issue in CityPulse:\n1. Go to Reports → New Report\n2. Choose issue type (pothole, streetlight, etc.)\n3. Mark location on the map\n4. Add description and photos\n5. Submit and earn +10 credits!"
  }
  
  if (lowerMessage.includes("credit") || lowerMessage.includes("earn") || lowerMessage.includes("point")) {
    return "Earn credits in CityPulse:\n• +10 credits for each report submitted\n• +2 credits per photo uploaded (up to 5 photos)\n• +1 credit for voting on reports\n• Credits can be redeemed for rewards!"
  }
  
  if (lowerMessage.includes("photo") || lowerMessage.includes("picture") || lowerMessage.includes("image")) {
    return "Photo guidelines:\n• Upload up to 5 photos per report\n• Each photo adds +2 credits\n• Photos help city workers understand the issue\n• Use clear, well-lit images for best results"
  }
  
  if (lowerMessage.includes("vote") || lowerMessage.includes("voting") || lowerMessage.includes("support")) {
    return "Voting system:\n• Vote on reports to show community support\n• Each vote earns +1 credit\n• Popular reports get priority attention\n• Help identify which issues matter most to your community"
  }
  
  if (lowerMessage.includes("reward") || lowerMessage.includes("redeem") || lowerMessage.includes("gift")) {
    return "Available rewards:\n• Coffee gift cards\n• City merchandise (t-shirts, mugs)\n• Priority badges for active users\n• Local business vouchers\n\nCheck the Credits section to see current offers!"
  }
  
  if (lowerMessage.includes("map") || lowerMessage.includes("location") || lowerMessage.includes("where")) {
    return "Interactive map features:\n• View all reports in your area\n• See city projects and updates\n• Mark exact locations for new reports\n• Explore your neighborhood's infrastructure status"
  }
  
  return null
}

export async function GET() {
  return NextResponse.json({ 
    status: "healthy",
    message: "Chat API is running",
    features: {
      ai: !!process.env.GOOGLE_AI_API_KEY,
      fallback: true,
      rateLimit: "10 requests per minute"
    }
  })
}

export async function POST(request: NextRequest) {
  let message: string = ""
  
  try {
    console.log("Chat API request received")
    
    const clientIP = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown"
    if (!checkRateLimit(clientIP)) {
      console.log("Rate limit exceeded for IP:", clientIP)
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment before trying again." },
        { status: 429 },
      )
    }

    const { message: requestMessage, conversationHistory = [] } = await request.json()
    message = requestMessage
    
    console.log("Processing message:", message.substring(0, 50) + "...")

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required and must be a string" }, { status: 400 })
    }

    if (message.length > 1000) {
      return NextResponse.json(
        { error: "Message too long. Please keep messages under 1000 characters." },
        { status: 400 },
      )
    }

    if (!Array.isArray(conversationHistory)) {
      return NextResponse.json({ error: "Invalid conversation history format" }, { status: 400 })
    }

    // Check if we have a Google AI API key
    if (!process.env.GOOGLE_AI_API_KEY) {
      console.warn("Google AI API key not configured, using fallback responses")
      
      // Try to provide a fallback response
      const fallbackResponse = getFallbackResponse(message)
      if (fallbackResponse) {
        console.log("Providing fallback response for:", message.substring(0, 30) + "...")
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }
      
      return NextResponse.json(
        { error: "AI service temporarily unavailable. Please contact support for immediate assistance." },
        { status: 503 },
      )
    }

    console.log("Attempting AI response with Google Gemini")
    const model = genAI.getGenerativeModel({ model: "gemini-pro" })

    // Build conversation context with validation
    const validHistory = conversationHistory
      .filter((msg: any) => msg && typeof msg.content === "string" && typeof msg.sender === "string")
      .slice(-10) // Keep last 10 messages for context
      .map((msg: any) => `${msg.sender === "user" ? "User" : "Assistant"}: ${msg.content}`)
      .join("\n")

    const prompt = `${SYSTEM_PROMPT}

Previous conversation:
${validHistory}

User: ${message}`

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    try {
      const response = await model.generateContent(prompt)
      clearTimeout(timeoutId)

      const result = await response.response
      const assistantMessage = result.text()

      if (!assistantMessage || assistantMessage.length === 0) {
        throw new Error("Empty response from AI")
      }

      console.log("AI response successful, length:", assistantMessage.length)
      return NextResponse.json({ message: assistantMessage })
    } catch (aiError: any) {
      clearTimeout(timeoutId)
      console.error("Google AI API error:", aiError)

      if (aiError.name === "AbortError") {
        console.log("Request timed out, providing fallback")
        const fallbackResponse = getFallbackResponse(message) || "I'm having trouble with the AI service right now, but I can help you with CityPulse! Here are some common topics:\n\n• How to report issues and earn credits\n• Understanding the voting system\n• Photo upload guidelines\n• Report status explanations\n\nFor specific questions, please try rephrasing or contact support at support@citypulse.com"
        
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }

      // Handle specific Google AI API errors
      if (aiError.message?.includes("quota") || aiError.message?.includes("limit")) {
        console.log("Quota/limit exceeded, providing fallback")
        const fallbackResponse = getFallbackResponse(message) || "AI service is currently at capacity, but I can still help you with CityPulse! Here are some quick answers:\n\n• Report issues to earn +10 credits\n• Upload photos for +2 credits each\n• Vote on reports for +1 credit\n• Check the Credits section for rewards"
        
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }

      if (aiError.message?.includes("invalid") || aiError.message?.includes("malformed")) {
        console.log("Invalid request format, providing fallback")
        const fallbackResponse = getFallbackResponse(message) || "I'm having trouble understanding your request, but I can help you with CityPulse! Here are some common topics:\n\n• How to report issues and earn credits\n• Understanding the voting system\n• Photo upload guidelines\n• Report status explanations"
        
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }

      if (aiError.message?.includes("permission") || aiError.message?.includes("unauthorized")) {
        console.error("Google AI API permission error:", aiError.message)
        const fallbackResponse = getFallbackResponse(message) || "AI service configuration error, but I can still help you with CityPulse! Here are some quick answers:\n\n• Report issues to earn +10 credits\n• Upload photos for +2 credits each\n• Vote on reports for +1 credit\n• Check the Credits section for rewards"
        
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }

      // For any other AI error, provide fallback
      console.warn("AI service failed, providing fallback response:", aiError.message)
      const fallbackResponse = getFallbackResponse(message)
      if (fallbackResponse) {
        return NextResponse.json({ 
          message: fallbackResponse,
          fallback: true 
        })
      }

      // If no specific fallback, provide a general helpful response
      const generalFallback = "I'm having trouble with the AI service right now, but I can help you with CityPulse! Here are some common topics:\n\n• How to report issues and earn credits\n• Understanding the voting system\n• Photo upload guidelines\n• Report status explanations\n\nFor specific questions, please try rephrasing or contact support at support@citypulse.com"
      
      return NextResponse.json({ 
        message: generalFallback,
        fallback: true 
      })
    }
  } catch (error: any) {
    console.error("Chat API error:", error)

    // Try to provide a fallback response even for unexpected errors
    const fallbackResponse = getFallbackResponse(message)
    if (fallbackResponse) {
      return NextResponse.json({ 
        message: fallbackResponse,
        fallback: true 
      })
    }

    // If all else fails, provide a helpful fallback message
    return NextResponse.json({ 
      message: "I'm experiencing technical difficulties, but I can still help you with CityPulse! Here are some quick answers:\n\n• Report issues to earn +10 credits\n• Upload photos for +2 credits each\n• Vote on reports for +1 credit\n• Check the Credits section for rewards\n\nFor immediate help, contact support@citypulse.com or call (555) 123-4567.",
      fallback: true 
    })
  }
}
