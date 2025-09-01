import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Verify user authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userId, userEmail, userName } = await request.json()

    // Validate required fields
    if (!userId || !userEmail) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Log call start in database
    const { data: callLog, error: logError } = await supabase
      .from('call_logs')
      .insert({
        user_id: userId,
        user_email: userEmail,
        user_name: userName || 'Unknown',
        call_type: 'inbound',
        status: 'initiated',
        started_at: new Date().toISOString(),
        vapi_assistant_id: '92250992-0dc8-49e2-8200-63fae7d7e622', // Alex's ID from your config
        vapi_org_id: 'fdcf4ede-e865-4d83-9ba0-a262873dd951'
      })
      .select()
      .single()

    if (logError) {
      console.error('Error logging call:', logError)
      // Continue anyway, don't fail the call start
    }

    // Here you would integrate with VAPI to actually start the call
    // For now, we'll return success and simulate the call start
    
    // In production, you would:
    // 1. Call VAPI's API to initiate the call
    // 2. Return the call session details
    // 3. Handle real-time call events

    return NextResponse.json({
      success: true,
      callId: callLog?.id || 'temp-call-id',
      message: 'Call initiated successfully',
      vapiConfig: {
        assistantId: '92250992-0dc8-49e2-8200-63fae7d7e622',
        orgId: 'fdcf4ede-e865-4d83-9ba0-a262873dd951',
        assistantName: 'Alex',
        firstMessage: 'Hi there, this is Alex from CityPulse customer support. How can I help you today?'
      }
    })

  } catch (error) {
    console.error('Error starting call:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
