# AI Chat Setup Guide

This guide will help you set up the AI chat functionality for CityPulse using Google's Gemini AI.

## Prerequisites

- Node.js 18+ installed
- A Google Cloud account
- Access to Google AI Studio (formerly MakerSuite)

## Step 1: Get Google AI API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key (it starts with "AIza...")

## Step 2: Configure Environment Variables

1. Copy the `env.example` file to `.env.local`:
   ```bash
   cp env.example .env.local
   ```

2. Edit `.env.local` and add your API key:
   ```bash
   GOOGLE_AI_API_KEY=your_actual_api_key_here
   ```

3. Add other required environment variables:
   ```bash
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # Development Redirect URL
   NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000
   ```

## Step 3: Install Dependencies

```bash
npm install
# or
pnpm install
# or
yarn install
```

## Step 4: Test the Chat

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/chat` in your browser
3. Try sending a message to test the AI integration

## Features

### AI-Powered Responses
- Uses Google Gemini Pro model for intelligent responses
- Context-aware conversations (remembers last 10 messages)
- Specialized knowledge about CityPulse features

### Fallback System
- When AI is unavailable, provides pre-written helpful responses
- Covers common questions about app usage
- Ensures users always get help

### Rate Limiting
- 10 requests per minute per IP address
- Prevents abuse and manages API costs

## Troubleshooting

### "AI service temporarily unavailable"
- Check if `GOOGLE_AI_API_KEY` is set in `.env.local`
- Verify the API key is valid and not expired
- Check Google AI Studio for quota limits

### "Too many requests"
- Wait a minute before sending another message
- This is normal rate limiting to prevent abuse

### "Request timed out"
- Try sending a shorter message
- Check your internet connection
- The AI service may be experiencing high load

### Fallback Mode
- When you see an orange "Fallback" badge, the AI service is unavailable
- You're still getting helpful responses from our knowledge base
- The chat remains fully functional

## API Response Examples

### Successful AI Response
```json
{
  "message": "To report an issue in CityPulse...",
  "fallback": false
}
```

### Fallback Response
```json
{
  "message": "To report an issue:\n1. Go to Reports...",
  "fallback": true
}
```

### Error Response
```json
{
  "error": "AI service temporarily unavailable. Please contact support for immediate assistance."
}
```

## Security Notes

- Never commit your `.env.local` file to version control
- The API key is only used server-side
- Rate limiting prevents abuse
- User messages are sent to Google AI for processing

## Support

If you continue to experience issues:

1. Check the browser console for error messages
2. Verify your environment variables are correct
3. Test your API key in Google AI Studio
4. Contact support at support@citypulse.com

## Cost Considerations

- Google AI API has usage-based pricing
- Typical costs: $0.0005 per 1K characters input, $0.0015 per 1K characters output
- Rate limiting helps control costs
- Monitor usage in Google Cloud Console

## Advanced Configuration

### Custom System Prompt
Edit the `SYSTEM_PROMPT` in `app/api/chat/route.ts` to customize the AI's behavior.

### Model Selection
Change the model in the API route:
```typescript
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" })
```

### Rate Limiting
Adjust rate limits in the `checkRateLimit` function:
```typescript
const maxRequests = 20 // Increase from 10
const windowMs = 120 * 1000 // Increase from 60 seconds
```
