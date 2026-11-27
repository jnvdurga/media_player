import type { Playlist } from '../types/playlist'

export function validatePlaylistName(name: string, playlists: Playlist[], excludeId?: string): string | null {
  const normalized = name.trim()
  if (!normalized) return 'Playlist name is required.'
  const duplicate = playlists.some(playlist =>
    playlist.id !== excludeId && playlist.name.trim().toLowerCase() === normalized.toLowerCase()
  )
  return duplicate ? 'A playlist with this name already exists.' : null
}
