import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export function useDraw() {
  const [draws, setDraws]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    fetchDraws()
  }, [])

  const fetchDraws = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('draws')
      .select('*')
      .eq('status', 'published')
      .order('draw_date', { ascending: false })
      .limit(12)
    if (error) setError(error.message)
    else setDraws(data ?? [])
    setLoading(false)
  }

  const getMyEntries = async (userId) => {
    const { data, error } = await supabase
      .from('draw_entries')
      .select('*, draws(draw_date, drawn_numbers, status)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    return { data, error }
  }

  const getLatestDraw = () => draws[0] ?? null

  return { draws, loading, error, getMyEntries, getLatestDraw, refetch: fetchDraws }
}
