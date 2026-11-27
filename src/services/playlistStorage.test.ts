import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadPlaylists, normalizePlaylists, savePlaylists } from './playlistStorage'
import { PLAYLIST_STORAGE_KEY } from '../constants/storageKeys'

describe('playlist persistence', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('saves and loads playlists', () => {
    const playlists = [{ id: '1', name: 'Favorites', songIds: ['song-1'] }]
    expect(savePlaylists(playlists)).toBeNull()
    expect(loadPlaylists()).toEqual({ playlists, error: null })
  })

  it('handles invalid JSON', () => {
    window.localStorage.setItem(PLAYLIST_STORAGE_KEY, '{bad')
    expect(loadPlaylists().playlists).toEqual([])
    expect(loadPlaylists().error).toContain('could not be loaded')
  })

  it('normalizes unexpected structures', () => {
    expect(normalizePlaylists([{ id: '1', name: 'Valid', songIds: ['a', 'a', 2] }, null])).toEqual([
      { id: '1', name: 'Valid', songIds: ['a'] },
    ])
  })

  it('handles unavailable localStorage writes', () => {
    vi.spyOn(window.localStorage.__proto__, 'setItem').mockImplementation(() => { throw new Error('Quota') })
    expect(savePlaylists([])).toContain('could not be saved')
  })
})
