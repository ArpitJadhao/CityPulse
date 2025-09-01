# CityPulse - Civic Engagement Platform

A modern civic engagement application where citizens can report infrastructure issues, earn credits, and participate in community improvement.

## Features

- 🏗️ **Issue Reporting**: Report potholes, broken streetlights, graffiti, and more
- 🎯 **Credit System**: Earn credits for reports, photos, and voting
- 🎁 **Rewards**: Redeem credits for gift cards and city merchandise
- 🗺️ **Interactive Maps**: View all reports and city projects
- 🤖 **AI Support Chat**: Get help with Google Gemini AI integration
- 📱 **Mobile-First Design**: Responsive interface for all devices
- 🔐 **Authentication**: Secure user accounts with Supabase
- 📞 **Voice Integration**: Call support with VAPI integration

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- Google AI API key (for chat functionality)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd CityPulse2-main
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp env.example .env.local
   # Edit .env.local with your API keys
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## AI Chat Setup

The application includes an AI-powered support chat using Google's Gemini AI. To set it up:

1. Get a Google AI API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Add `GOOGLE_AI_API_KEY=your_key_here` to your `.env.local`
3. Navigate to `/chat` to test the AI functionality

**Features:**
- Intelligent responses about CityPulse features
- Fallback responses when AI is unavailable
- Rate limiting to prevent abuse
- Context-aware conversations

For detailed setup instructions, see [AI_CHAT_SETUP.md](./AI_CHAT_SETUP.md)

## Environment Variables

Required environment variables:

```bash
# Google AI API
GOOGLE_AI_API_KEY=your_google_ai_api_key

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# VAPI (for call features)
VAPI_API_KEY=your_vapi_api_key
VAPI_API_URL=https://api.vapi.ai
VAPI_WEBHOOK_URL=your_webhook_url
```

## Testing

Test the chat API functionality:

```bash
node test-chat.js
```

Make sure the development server is running first.

## Project Structure

```
CityPulse2-main/
├── app/                    # Next.js app router
│   ├── api/               # API routes
│   │   └── chat/         # AI chat endpoint
│   ├── chat/              # Chat interface
│   └── ...                # Other pages
├── components/             # React components
├── lib/                    # Utility libraries
├── scripts/                # Database scripts
└── styles/                 # Global styles
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## Support

- **Email**: support@citypulse.com
- **Phone**: (555) 123-4567
- **Documentation**: See individual feature READMEs

## License

This project is licensed under the MIT License.

---

*Built with Next.js, React, TypeScript, and Tailwind CSS*