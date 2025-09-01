# VAPI Call Integration Setup Guide

This guide will help you set up the VAPI call integration for Alex, your CityPulse voice assistant.

## Prerequisites

1. **VAPI Account**: Sign up at [vapi.ai](https://vapi.ai) and get your API credentials
2. **Supabase Database**: Ensure your Supabase project is set up and running
3. **Environment Variables**: Configure the necessary environment variables

## Environment Variables

Create a `.env.local` file in your project root with the following variables:

```bash
# VAPI Configuration
VAPI_API_KEY=your_vapi_api_key_here
VAPI_API_URL=https://api.vapi.ai
VAPI_WEBHOOK_URL=https://your-domain.com/api/webhooks/vapi

# Supabase Configuration (if not already set)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
```

## Database Setup

Run the SQL script to create the call_logs table:

```bash
# Connect to your Supabase database and run:
psql -h your-supabase-host -U postgres -d postgres -f scripts/009_create_call_logs_table.sql
```

Or copy and paste the SQL from `scripts/009_create_call_logs_table.sql` into your Supabase SQL editor.

## VAPI Assistant Configuration

Your Alex assistant is already configured with the following settings:

- **Assistant ID**: `92250992-0dc8-49e2-8200-63fae7d7e622`
- **Organization ID**: `fdcf4ede-e865-4d83-9ba0-a262873dd951`
- **Voice**: Harry (VAPI provider)
- **Model**: GPT-4o (OpenAI)
- **Transcriber**: Nova-3 (Deepgram)

## Features

### 1. Call Button
- Integrated into the main navigation
- Shows call status and duration
- Mute/unmute functionality
- Quick access from any page

### 2. Full Call Interface
- Dedicated `/call` page with full-screen interface
- Real-time transcript display
- Quick action buttons for common queries
- Call controls (mute, speaker, end call)

### 3. Call Logging
- Tracks all call interactions
- Stores call duration and status
- Links calls to user accounts
- Provides analytics data

### 4. Webhook Integration
- Handles VAPI call events
- Updates call status in real-time
- Processes transcripts and function calls
- Error handling and logging

## Usage

### For Users
1. Click the "Call Alex" button in the navigation
2. Or visit `/call` for the full call interface
3. Click the green phone button to start a call
4. Speak naturally with Alex
5. Use quick action buttons for common queries
6. End call when finished

### For Developers
1. **Starting a call**: POST to `/api/call/start`
2. **Ending a call**: POST to `/api/call/end`
3. **Webhook events**: VAPI sends events to `/api/webhooks/vapi`
4. **Call logs**: Stored in `call_logs` table

## API Endpoints

### Start Call
```typescript
POST /api/call/start
{
  "userId": "user-uuid",
  "userEmail": "user@example.com",
  "userName": "User Name"
}
```

### End Call
```typescript
POST /api/call/end
{
  "userId": "user-uuid",
  "duration": 120
}
```

### Webhook
```typescript
POST /api/webhooks/vapi
// Handles VAPI events: call-started, call-connected, call-ended, transcript, etc.
```

## Customization

### Voice Assistant Personality
Edit `lib/vapi-config.ts` to modify:
- Alex's greeting messages
- Quick actions
- Call flow configuration
- Emergency handling

### Call Interface
Customize the call interface in:
- `components/call-button.tsx` - Navigation call button
- `components/vapi-call-interface.tsx` - Full call interface
- `app/call/page.tsx` - Call page layout

### Database Schema
Modify `scripts/009_create_call_logs_table.sql` to add:
- Additional call metadata fields
- Custom analytics views
- User feedback tracking

## Testing

1. **Local Development**: Use ngrok or similar to expose your webhook endpoint
2. **Test Calls**: Make test calls through the VAPI dashboard
3. **Webhook Testing**: Use tools like webhook.site for testing
4. **Database Verification**: Check call_logs table for call records

## Troubleshooting

### Common Issues

1. **Call not starting**
   - Check VAPI API key in environment variables
   - Verify webhook URL is accessible
   - Check browser console for errors

2. **Webhook not receiving events**
   - Ensure webhook URL is publicly accessible
   - Check VAPI webhook configuration
   - Verify webhook signature if enabled

3. **Database errors**
   - Run the SQL script to create call_logs table
   - Check Supabase connection settings
   - Verify user permissions

### Debug Mode

Enable debug logging by adding to your environment:

```bash
DEBUG=vapi:*
NODE_ENV=development
```

## Security Considerations

1. **Webhook Verification**: Implement webhook signature verification
2. **Rate Limiting**: Add rate limiting to call endpoints
3. **User Authentication**: Ensure only authenticated users can make calls
4. **Data Privacy**: Handle call transcripts and metadata securely

## Production Deployment

1. **Environment Variables**: Set production VAPI credentials
2. **Webhook URL**: Update to your production domain
3. **SSL**: Ensure HTTPS for webhook endpoints
4. **Monitoring**: Set up logging and monitoring for call analytics
5. **Backup**: Regular database backups for call logs

## Support

For VAPI-specific issues:
- [VAPI Documentation](https://docs.vapi.ai)
- [VAPI Support](https://vapi.ai/support)

For CityPulse integration issues:
- Check the application logs
- Verify database connectivity
- Test API endpoints individually

## Next Steps

1. **Real VAPI Integration**: Replace mock calls with actual VAPI API calls
2. **Advanced Features**: Add call recording, sentiment analysis
3. **Analytics Dashboard**: Create call analytics and reporting
4. **Multi-language Support**: Add support for different languages
5. **Call Scheduling**: Allow users to schedule callbacks
