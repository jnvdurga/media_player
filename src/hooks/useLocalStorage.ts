import { useCallback, useState } from 'react'
import type { Playlist } from '../types/playlist'
import { loadPlaylists, savePlaylists } from '../services/playlistStorage'

export function useLocalStorage() {
  const [initial] = useState(loadPlaylists)
  const [storageError, setStorageError] = useState(initial.error)
  const save = useCallback((playlists: Playlist[]) => {
    setStorageError(savePlaylists(playlists))
  }, [])
  return { initialPlaylists: initial.playlists, storageError, save }
}
