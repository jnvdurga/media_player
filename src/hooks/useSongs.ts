import { useCallback, useEffect, useState } from 'react'
import type { Song } from '../types/song'
import { getSongs } from '../services/songService'

export function useSongs() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const next = await getSongs()
      setSongs(next)
    } catch (requestError) {
      setSongs([])
      setError(requestError instanceof Error ? requestError.message : 'The song library could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getSongs().then(next => { if (active) setSongs(next) }).catch(requestError => {
      if (active) { setSongs([]); setError(requestError instanceof Error ? requestError.message : 'The song library could not be loaded.') }
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])


  return { songs, loading, error, retry: load }
}
