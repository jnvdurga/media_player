import type { Playlist } from '../../types/playlist'
import type { Song } from '../../types/song'
import { formatPlaylistDuration } from '../../utils/playlistUtils'
import { Icon } from '../ui/Icon'

export function PlaylistCard({ playlist, songs, selected, onSelect }: { playlist: Playlist; songs: Song[]; selected: boolean; onSelect: () => void }) {
  return <button className={`playlist-link ${selected ? 'selected' : ''}`} onClick={onSelect}>
    <span className="playlist-cover"><Icon name="heart" size={15}/></span>
    <span><strong>{playlist.name}</strong><small>{playlist.songIds.length} songs · {formatPlaylistDuration(playlist.songIds, songs)}</small></span>
  </button>
}
