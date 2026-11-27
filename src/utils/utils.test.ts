import { describe, expect, it } from 'vitest'
import { formatDuration } from './formatDuration'
import { calculatePlaylistDuration, formatPlaylistDuration, hasSong } from './playlistUtils'
import { validatePlaylistName } from './validators'

describe('music utility functions', () => {
  const songs = [
    { id: '1', title: 'One', artist: 'A', genre: 'Pop', duration: 125 },
    { id: '2', title: 'Two', artist: 'B', genre: 'Rock', duration: 75 },
  ]

  it('formats durations', () => {
    expect(formatDuration(125)).toBe('2:05')
  })

  it('calculates and formats playlist durations', () => {
    expect(calculatePlaylistDuration(['1', '2'], songs)).toBe(200)
    expect(formatPlaylistDuration(['1', '2'], songs)).toBe('3 min 20 sec')
  })

  it('detects duplicate songs', () => {
    expect(hasSong(['1', '2'], '2')).toBe(true)
    expect(hasSong(['1'], '2')).toBe(false)
  })

  it('validates required and duplicate playlist names ignoring case', () => {
    const playlists = [{ id: 'a', name: 'My Favorites', songIds: [] }]
    expect(validatePlaylistName('  ', playlists)).toBe('Playlist name is required.')
    expect(validatePlaylistName('  my favorites ', playlists)).toBe('A playlist with this name already exists.')
    expect(validatePlaylistName('Road Trip', playlists)).toBeNull()
  })
})
