
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const vonageApiKey = Deno.env.get('VONAGE_API_KEY')
    const vonageApiSecret = Deno.env.get('VONAGE_API_SECRET')
    
    if (!vonageApiKey || !vonageApiSecret) {
      throw new Error('Vonage API credentials not configured')
    }

    const url = new URL(req.url)
    const pathSegments = url.pathname.split('/').filter(Boolean)
    const action = pathSegments[pathSegments.length - 1]

    console.log('📞 Vonage API Request:', { method: req.method, action })

    if (req.method === 'POST') {
      if (action === 'initiate') {
        const { to, from, answerUrl, eventUrl } = await req.json()
        
        console.log('🔄 Initiating Vonage call:', { to, from })
        
        // Mock Vonage API call - in production, use actual Vonage Voice API
        const mockCall = {
          id: `vonage-${Date.now()}`,
          to,
          from,
          status: 'initiated',
          direction: 'outbound',
          startTime: new Date().toISOString(),
          conversationId: `conv-${Date.now()}`
        }

        // Simulate call progression
        setTimeout(() => {
          console.log('📞 Call status updated to ringing')
        }, 1000)

        return new Response(
          JSON.stringify(mockCall),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      
      if (action === 'hangup') {
        const callId = pathSegments[pathSegments.length - 2]
        console.log('📴 Hanging up call:', callId)
        
        return new Response(
          JSON.stringify({ success: true, callId }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    if (req.method === 'GET') {
      if (action === 'history') {
        console.log('📋 Fetching call history')
        
        const mockHistory = [
          {
            id: 'call-1',
            to: '+33123456789',
            from: '+33987654321',
            status: 'completed',
            duration: 180,
            startTime: new Date(Date.now() - 3600000).toISOString(),
            endTime: new Date(Date.now() - 3420000).toISOString(),
            direction: 'outbound'
          },
          {
            id: 'call-2',
            to: '+33555666777',
            from: '+33987654321',
            status: 'completed',
            duration: 45,
            startTime: new Date(Date.now() - 7200000).toISOString(),
            endTime: new Date(Date.now() - 7155000).toISOString(),
            direction: 'outbound'
          }
        ]

        return new Response(
          JSON.stringify({ calls: mockHistory }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      
      // Get specific call status
      const callId = action
      console.log('📊 Getting call status for:', callId)
      
      const mockCallStatus = {
        id: callId,
        status: 'answered',
        duration: 120,
        startTime: new Date(Date.now() - 120000).toISOString()
      }

      return new Response(
        JSON.stringify(mockCallStatus),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    throw new Error('Method not allowed')

  } catch (error) {
    console.error('❌ Vonage API Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
