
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
    const url = new URL(req.url)
    const pathSegments = url.pathname.split('/').filter(Boolean)
    const action = pathSegments[pathSegments.length - 1]

    console.log('🌐 WebRTC API Request:', { method: req.method, action })

    if (req.method === 'POST') {
      if (action === 'initiate') {
        const { callId, mediaConstraints } = await req.json()
        
        console.log('🔄 Initiating WebRTC call:', callId)
        
        const mockCall = {
          id: callId,
          status: 'connecting',
          isVideoEnabled: mediaConstraints?.video || false,
          isAudioEnabled: mediaConstraints?.audio || true,
          startTime: new Date().toISOString()
        }

        return new Response(
          JSON.stringify(mockCall),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
      
      if (action === 'signaling') {
        const { callId, type, data } = await req.json()
        console.log('📡 Processing signaling message:', { callId, type })
        
        // Handle signaling for WebRTC (offers, answers, ICE candidates)
        return new Response(
          JSON.stringify({ success: true, callId, type }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    if (req.method === 'GET') {
      const callId = action
      console.log('📊 Getting WebRTC call status for:', callId)
      
      const mockCallStatus = {
        id: callId,
        status: 'connected',
        isVideoEnabled: true,
        isAudioEnabled: true,
        startTime: new Date(Date.now() - 60000).toISOString()
      }

      return new Response(
        JSON.stringify(mockCallStatus),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    throw new Error('Method not allowed')

  } catch (error) {
    console.error('❌ WebRTC API Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
