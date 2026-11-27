import { createContext, useEffect, useReducer, useState, type ReactNode } from 'react'
import type { Playlist } from '../types/playlist'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { validatePlaylistName } from '../utils/validators'

type Action =
  | { type: 'create'; playlist: Playlist }
  | { type: 'rename'; id: string; name: string }
  | { type: 'delete'; id: string }
  | { type: 'add'; id: string; songId: string }
  | { type: 'remove'; id: string; songId: string }
  | { type: 'move'; id: string; songId: string; direction: -1 | 1 }

function reducer(state: Playlist[], action: Action): Playlist[] {
  switch (action.type) {
    case 'create': return [...state, action.playlist]
    case 'rename': return state.map(p => p.id === action.id ? { ...p, name: action.name } : p)
    case 'delete': return state.filter(p => p.id !== action.id)
    case 'add': return state.map(p => p.id === action.id && !p.songIds.includes(action.songId) ? { ...p, songIds: [...p.songIds, action.songId] } : p)
    case 'remove': return state.map(p => p.id === action.id ? { ...p, songIds: p.songIds.filter(id => id !== action.songId) } : p)
    case 'move': return state.map(p => {
      if (p.id !== action.id) return p
      const index = p.songIds.indexOf(action.songId)
      const nextIndex = index + action.direction
      if (index < 0 || nextIndex < 0 || nextIndex >= p.songIds.length) return p
      const songIds = [...p.songIds]
      ;[songIds[index], songIds[nextIndex]] = [songIds[nextIndex], songIds[index]]
      return { ...p, songIds }
    })
  }
}

export interface PlaylistContextValue {
  playlists: Playlist[]
  selectedId: string
  selectedPlaylist: Playlist | undefined
  storageError: string | null
  selectPlaylist: (id: string) => void
  createPlaylist: (name: string) => { ok: boolean; message: string }
  renamePlaylist: (id: string, name: string) => { ok: boolean; message: string }
  deletePlaylist: (id: string) => void
  addSong: (id: string, songId: string) => void
  removeSong: (id: string, songId: string) => void
  moveSong: (id: string, songId: string, direction: -1 | 1) => void
}

export const PlaylistContext = createContext<PlaylistContextValue | null>(null)

export function PlaylistProvider({ children }: { children: ReactNode }) {
  const storage = useLocalStorage()
  const [playlists, dispatch] = useReducer(reducer, storage.initialPlaylists)
  const [selectedId, setSelectedId] = useState(storage.initialPlaylists[0]?.id ?? '')

  useEffect(() => { storage.save(playlists) }, [playlists]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selectedId && !playlists.some(p => p.id === selectedId)) setSelectedId(playlists[0]?.id ?? '')
  }, [playlists, selectedId])

  const selectedPlaylist = playlists.find(p => p.id === selectedId)
  const createPlaylist = (name: string) => {
    const error = validatePlaylistName(name, playlists)
    if (error) return { ok: false, message: error }
    const id = crypto.randomUUID()
    dispatch({ type: 'create', playlist: { id, name: name.trim(), songIds: [] } })
    setSelectedId(id)
    return { ok: true, message: '' }
  }
  const renamePlaylist = (id: string, name: string) => {
    const error = validatePlaylistName(name, playlists, id)
    if (error) return { ok: false, message: error }
    dispatch({ type: 'rename', id, name: name.trim() })
    return { ok: true, message: '' }
  }

  const value: PlaylistContextValue = {
    playlists, selectedId, selectedPlaylist, storageError: storage.storageError,
    selectPlaylist: setSelectedId,
    createPlaylist,
    renamePlaylist,
    deletePlaylist: id => dispatch({ type: 'delete', id }),
    addSong: (id, songId) => dispatch({ type: 'add', id, songId }),
    removeSong: (id, songId) => dispatch({ type: 'remove', id, songId }),
    moveSong: (id, songId, direction) => dispatch({ type: 'move', id, songId, direction }),
  }
  return <PlaylistContext.Provider value={value}>{children}</PlaylistContext.Provider>
}
