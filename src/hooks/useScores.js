import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './useAuth'

export function useScores() {
  const { user } = useAuth()
  const [scores, setScores]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const fetchScores = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', user.id)
      .order('played_on', { ascending: false })
      .limit(5)
    if (error) setError(error.message)
    else setScores(data ?? [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchScores() }, [fetchScores])

  const addScore = async ({ score, playedOn }) => {
    if (!user) return { error: 'Not authenticated' }

    // Validate score range
    if (score < 1 || score > 45) return { error: 'Score must be between 1 and 45' }

    // Check for duplicate date
    const { data: existing } = await supabase
      .from('scores')
      .select('id')
      .eq('user_id', user.id)
      .eq('played_on', playedOn)
      .maybeSingle()

    if (existing) return { error: 'A score for this date already exists' }

    // Insert new score
    const { data, error } = await supabase
      .from('scores')
      .insert({ user_id: user.id, score, played_on: playedOn })
      .select()
      .single()

    if (error) return { error: error.message }

    // Enforce rolling 5: delete oldest if > 5 scores
    const { data: allScores } = await supabase
      .from('scores')
      .select('id, played_on')
      .eq('user_id', user.id)
      .order('played_on', { ascending: false })

    if (allScores && allScores.length > 5) {
      const toDelete = allScores.slice(5).map(s => s.id)
      await supabase.from('scores').delete().in('id', toDelete)
    }

    await fetchScores()
    return { data }
  }

  const updateScore = async (id, { score, playedOn }) => {
    if (score < 1 || score > 45) return { error: 'Score must be between 1 and 45' }

    // Check duplicate date (excluding this record)
    const { data: existing } = await supabase
      .from('scores')
      .select('id')
      .eq('user_id', user.id)
      .eq('played_on', playedOn)
      .neq('id', id)
      .maybeSingle()

    if (existing) return { error: 'A score for this date already exists' }

    const { data, error } = await supabase
      .from('scores')
      .update({ score, played_on: playedOn })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) return { error: error.message }
    await fetchScores()
    return { data }
  }

  const deleteScore = async (id) => {
    const { error } = await supabase
      .from('scores')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) return { error: error.message }
    await fetchScores()
    return {}
  }

  return { scores, loading, error, addScore, updateScore, deleteScore, refetch: fetchScores }
}
