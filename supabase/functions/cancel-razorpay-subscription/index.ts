// supabase/functions/cancel-razorpay-subscription/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { userId } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const { data: profile } = await supabase
      .from('profiles')
      .select('razorpay_subscription_id')
      .eq('id', userId)
      .single()

    if (!profile?.razorpay_subscription_id) {
      throw new Error('No active Razorpay subscription found')
    }

    const authHeader = `Basic ${btoa(`${Deno.env.get('VITE_RAZORPAY_KEY_ID')}:${Deno.env.get('RAZORPAY_KEY_SECRET')}`)}`

    // Cancel subscription at the end of current cycle
    const cancelResp = await fetch(`https://api.razorpay.com/v1/subscriptions/${profile.razorpay_subscription_id}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify({
        cancel_at_cycle_end: 1
      }),
    })

    const result = await cancelResp.json()
    if (result.error) throw new Error(result.error.description)

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
