import { useContext } from 'react'
import { PlaylistContext } from '../context/PlaylistContext'

export function usePlaylists() {
  const context = useContext(PlaylistContext)
  if (!context) throw new Error('usePlaylists must be used inside PlaylistProvider')
  return context
}
