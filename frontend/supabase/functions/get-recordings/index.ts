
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
    console.log('📁 Fetching recording sessions...')

    // Mock recording sessions for demo
    const mockSessions = [
      {
        id: 'recording-1',
        type: 'call',
        status: 'completed',
        startTime: new Date(Date.now() - 3600000).toISOString(),
        endTime: new Date(Date.now() - 3300000).toISOString(),
        duration: 300,
        participants: ['Agent Smith', 'Client Dupont'],
        metadata: { audioUrl: 'https://example.com/recording1.webm' }
      },
      {
        id: 'recording-2',
        type: 'conversation',
        status: 'completed',
        startTime: new Date(Date.now() - 7200000).toISOString(),
        endTime: new Date(Date.now() - 6900000).toISOString(),
        duration: 180,
        participants: ['Agent Martin', 'Client Bernard'],
        metadata: { audioUrl: 'https://example.com/recording2.webm' }
      }
    ]

    return new Response(
      JSON.stringify({ sessions: mockSessions }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('❌ Error fetching recordings:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
