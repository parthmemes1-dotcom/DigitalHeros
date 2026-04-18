import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { loadRazorpay } from '@/lib/razorpay'
import { useAuth } from './useAuth'

export function useSubscription() {
  const { user, profile, refreshProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const subscribe = async (plan = 'monthly') => {
    if (!user) return { error: 'Not authenticated' }
    setLoading(true)
    setError(null)

    try {
      const planId = plan === 'yearly'
        ? import.meta.env.VITE_RAZORPAY_YEARLY_PLAN_ID
        : import.meta.env.VITE_RAZORPAY_MONTHLY_PLAN_ID

      // Call Supabase Edge Function to create Razorpay Subscription
      const { data, error } = await supabase.functions.invoke('create-razorpay-subscription', {
        body: { planId, userId: user.id, email: user.email },
      })

      if (error) throw new Error(error.message)

      const loaded = await loadRazorpay()
      if (!loaded) throw new Error('Razorpay SDK failed to load')

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        subscription_id: data.subscriptionId,
        name: 'Digital Heroes',
        description: `${plan.charAt(0).toUpperCase() + plan.slice(1)} Subscription`,
        handler: async function (response) {
          // You could verify the payment signature here via another function call,
          // but for subscriptions, Razorpay will send a webhook soon anyway.
          // We can just refresh to show the user the update.
          await refreshProfile()
          window.location.href = '/dashboard?subscribed=1'
        },
        prefill: {
          name: profile?.full_name || '',
          email: user.email || '',
        },
        theme: {
          color: '#1D9E75',
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const cancelSubscription = async () => {
    if (!user) return { error: 'Not authenticated' }
    setLoading(true)

    const { error } = await supabase.functions.invoke('cancel-razorpay-subscription', {
      body: { userId: user.id },
    })

    if (!error) await refreshProfile()
    setLoading(false)
    return { error: error?.message }
  }

  const updateCharityPct = async (pct) => {
    if (pct < 10 || pct > 100) return { error: 'Minimum 10%' }
    const { error } = await supabase
      .from('profiles')
      .update({ charity_pct: pct })
      .eq('id', user.id)
    if (!error) await refreshProfile()
    return { error: error?.message }
  }

  const updateCharity = async (charityId) => {
    const { error } = await supabase
      .from('profiles')
      .update({ charity_id: charityId })
      .eq('id', user.id)
    if (!error) await refreshProfile()
    return { error: error?.message }
  }

  return {
    profile,
    loading,
    error,
    subscribe,
    cancelSubscription,
    updateCharityPct,
    updateCharity,
    isActive: profile?.subscription_status === 'active',
  }
}
