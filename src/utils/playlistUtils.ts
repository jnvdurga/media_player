import type { Song } from '../types/song'

export function calculatePlaylistDuration(songIds: string[], songs: Song[]): number {
  return songIds.reduce((total, id) => total + (songs.find(song => song.id === id)?.duration ?? 0), 0)
}

export function formatPlaylistDuration(songIds: string[], songs: Song[]): string {
  const total = calculatePlaylistDuration(songIds, songs)
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return seconds ? `${minutes} min ${seconds} sec` : `${minutes} min`
}

export function hasSong(songIds: string[], songId: string): boolean {
  return songIds.includes(songId)
}
