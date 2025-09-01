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

    const { userId, duration } = await request.json()

    // Validate required fields
    if (!userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Update the most recent call log for this user
    const { data: callLog, error: updateError } = await supabase
      .from('call_logs')
      .update({
        status: 'completed',
        ended_at: new Date().toISOString(),
        duration_seconds: duration || 0
      })
      .eq('user_id', userId)
      .eq('status', 'initiated')
      .order('started_at', { ascending: false })
      .limit(1)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating call log:', updateError)
      // Continue anyway, don't fail the call end
    }

    // Here you would integrate with VAPI to actually end the call
    // For now, we'll return success and simulate the call end
    
    // In production, you would:
    // 1. Call VAPI's API to terminate the call
    // 2. Handle any cleanup needed
    // 3. Process call analytics

    return NextResponse.json({
      success: true,
      message: 'Call ended successfully',
      callDuration: duration || 0,
      callLog: callLog
    })

  } catch (error) {
    console.error('Error ending call:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
