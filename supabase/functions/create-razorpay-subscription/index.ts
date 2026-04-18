// supabase/functions/create-razorpay-subscription/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const { planId, userId, email } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // Check for existing Razorpay customer
    const { data: profile } = await supabase
      .from('profiles')
      .select('razorpay_customer_id, full_name')
      .eq('id', userId)
      .single()

    let customerId = profile?.razorpay_customer_id

    const authHeader = `Basic ${btoa(`${Deno.env.get('VITE_RAZORPAY_KEY_ID')}:${Deno.env.get('RAZORPAY_KEY_SECRET')}`)}`

    // 1. Create Customer if not exists
    if (!customerId) {
      const customerResp = await fetch('https://api.razorpay.com/v1/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
        },
        body: JSON.stringify({
          name: profile?.full_name || 'User',
          email: email,
          notes: { supabase_user_id: userId }
        }),
      })
      const customer = await customerResp.json()
      if (customer.error) throw new Error(customer.error.description)
      customerId = customer.id

      await supabase
        .from('profiles')
        .update({ razorpay_customer_id: customerId })
        .eq('id', userId)
    }

    // 2. Create Subscription
    const subscriptionResp = await fetch('https://api.razorpay.com/v1/subscriptions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify({
        plan_id: planId,
        customer_id: customerId,
        total_count: 120, // 10 years for monthly, or adjust
        quantity: 1,
        customer_notify: 1,
        notes: { userId }
      }),
    })

    const subscription = await subscriptionResp.json()
    if (subscription.error) throw new Error(subscription.error.description)

    return new Response(JSON.stringify({ subscriptionId: subscription.id }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
