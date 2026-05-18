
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
    const { sessionId } = await req.json()
    
    if (!sessionId) {
      throw new Error('Session ID is required')
    }

    console.log('📊 Fetching analytics for session:', sessionId)

    // Mock analytics data for demo
    const mockAnalytics = {
      id: `analysis-${sessionId}`,
      sessionId,
      transcription: "Bonjour Monsieur Dupont, je vous appelle suite à votre demande concernant votre commande #12345. Je vois qu'il y a eu un retard de livraison. Je comprends votre frustration et je vais tout faire pour résoudre ce problème rapidement. Nous pouvons vous proposer une livraison express gratuite et un bon d'achat de 20€ en compensation. Cela vous convient-il ?",
      speakers: ["Agent", "Client"],
      sentimentScore: 0.15,
      keywords: ["commande", "retard", "livraison", "compensation", "service", "résolution"],
      summary: "Appel de service client pour un retard de livraison. L'agent a rapidement identifié le problème et proposé une solution satisfaisante incluant une compensation. Le client a accepté la proposition.",
      actionItems: [
        "Programmer livraison express pour demain",
        "Générer bon d'achat de 20€",
        "Mettre à jour le statut de la commande",
        "Envoyer email de confirmation au client"
      ],
      createdAt: new Date().toISOString()
    }

    return new Response(
      JSON.stringify({ analysis: mockAnalytics }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('❌ Error fetching analytics:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
