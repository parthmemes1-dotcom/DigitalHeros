// supabase/functions/stripe-webhook/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'https://esm.sh/stripe@14'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!, { apiVersion: '2023-10-16' })
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')!

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

serve(async (req) => {
  const signature = req.headers.get('stripe-signature')
  const body = await req.text()

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature!, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed', err)
    return new Response('Bad signature', { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        if (!userId) break

        const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
        const plan = subscription.items.data[0].price.recurring?.interval === 'year' ? 'yearly' : 'monthly'

        await supabase.from('profiles').update({
          stripe_customer_id: session.customer as string,
          subscription_status: 'active',
          subscription_plan: plan,
          subscription_renewal: new Date(subscription.current_period_end * 1000).toISOString(),
        }).eq('id', userId)
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string
        const subscription = await stripe.subscriptions.retrieve(invoice.subscription as string)

        await supabase.from('profiles').update({
          subscription_status: 'active',
          subscription_renewal: new Date(subscription.current_period_end * 1000).toISOString(),
        }).eq('stripe_customer_id', customerId)
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        await supabase.from('profiles').update({
          subscription_status: 'lapsed',
        }).eq('stripe_customer_id', invoice.customer as string)
        break
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object as Stripe.Subscription
        await supabase.from('profiles').update({
          subscription_status: 'inactive',
          subscription_plan: null,
          subscription_renewal: null,
        }).eq('stripe_customer_id', sub.customer as string)
        break
      }
    }
  } catch (err) {
    console.error('Error handling event', event.type, err)
    return new Response('Handler error', { status: 500 })
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
