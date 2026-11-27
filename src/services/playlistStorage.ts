import type { Playlist } from '../types/playlist'
import { PLAYLIST_STORAGE_KEY } from '../constants/storageKeys'

export function normalizePlaylists(value: unknown): Playlist[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  return value.flatMap(item => {
    if (typeof item !== 'object' || item === null) return []
    const candidate = item as Partial<Playlist>
    if (typeof candidate.id !== 'string' || typeof candidate.name !== 'string' || !candidate.name.trim() || !Array.isArray(candidate.songIds)) return []
    if (seen.has(candidate.id)) return []
    seen.add(candidate.id)
    const songIds = [...new Set(candidate.songIds.filter((id): id is string => typeof id === 'string'))]
    return [{ id: candidate.id, name: candidate.name.trim(), songIds }]
  })
}

export function loadPlaylists(): { playlists: Playlist[]; error: string | null } {
  try {
    const raw = window.localStorage.getItem(PLAYLIST_STORAGE_KEY)
    if (!raw) return { playlists: [], error: null }
    return { playlists: normalizePlaylists(JSON.parse(raw)), error: null }
  } catch {
    return { playlists: [], error: 'Saved playlists could not be loaded. A fresh playlist list was started.' }
  }
}

export function savePlaylists(playlists: Playlist[]): string | null {
  try {
    window.localStorage.setItem(PLAYLIST_STORAGE_KEY, JSON.stringify(playlists))
    return null
  } catch {
    return 'Changes could not be saved to browser storage.'
  }
}
