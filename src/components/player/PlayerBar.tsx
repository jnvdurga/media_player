import type { Song } from '../../types/song'
import { Icon } from '../ui/Icon'
import { Button } from '../ui/Button'

export function PlayerBar({ currentSong, canPlay, isPlaying, onToggle, onNext, onPrevious }: { currentSong?: Song; canPlay: boolean; isPlaying: boolean; onToggle: () => void; onNext: () => void; onPrevious: () => void }) {
  return <footer className="player-bar">
    <div className="now-playing">{currentSong ? <><div className="cover player-cover"><span>{currentSong.title.slice(0, 1)}</span></div><div><strong>{currentSong.title}</strong><span>{currentSong.artist}</span></div></> : <div className="no-track"><strong>No song selected</strong><span>Choose a song to begin</span></div>}</div>
    <div className="player-controls">
      <Button variant="ghost" aria-label="Previous song" disabled={!currentSong} onClick={onPrevious} icon={<Icon name="prev"/>}/>
      <Button variant="ghost" className="play-button" aria-label={isPlaying ? 'Pause' : 'Play'} disabled={!currentSong || !canPlay} onClick={onToggle} icon={<Icon name={isPlaying ? 'pause' : 'play'} size={20}/>}/>
      <Button variant="ghost" aria-label="Next song" disabled={!currentSong} onClick={onNext} icon={<Icon name="next"/>}/>
    </div>
    <div className="player-state">{currentSong && <><span>{isPlaying ? 'Playing' : 'Paused'}</span><div className="progress"><span style={{ width: isPlaying ? '38%' : '14%' }}/></div></>}</div>
  </footer>
}
