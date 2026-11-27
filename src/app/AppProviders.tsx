import type { ReactNode } from 'react'
import { PlaylistProvider } from '../context/PlaylistContext'
import { PlayerProvider } from '../context/PlayerContext'

export function AppProviders({ children }: { children: ReactNode }) {
  return <PlaylistProvider><PlayerProvider>{children}</PlayerProvider></PlaylistProvider>
}
