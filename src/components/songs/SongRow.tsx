import type { CSSProperties } from "react";
import type { Song } from "../../types/song";
import { formatDuration } from "../../utils/formatDuration";
import { Icon } from "../ui/Icon";
import { Button } from "../ui/Button";

interface SongRowProps {
  song: Song;
  index: number;
  variant?: "library" | "playlist";
  added?: boolean;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  isCurrentSong?: boolean;
  isPlaying?: boolean;
  onPlay?: () => void;
  onAdd?: () => void;
  onRemove?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function SongRow({
  song,
  index,
  variant = "library",
  added,
  canMoveUp,
  canMoveDown,
  isCurrentSong,
  isPlaying,
  onPlay,
  onAdd,
  onRemove,
  onMoveUp,
  onMoveDown,
}: SongRowProps) {
  const coverStyle = {
    "--cover": `hsl(${(index * 37) % 360} 45% 38%)`,
  } as CSSProperties;

  const isActive = Boolean(isCurrentSong && isPlaying);

  const cover = (
    <button
      type="button"
      className={`cover ${variant === "playlist" ? "small" : ""} song-cover-button`}
      style={coverStyle}
      onClick={onPlay}
      disabled={!song.audioUrl}
      aria-label={`${isActive ? "Pause" : "Play"} ${song.title}`}
      title={song.audioUrl ? `Play ${song.title}` : "Preview unavailable"}
    >
      {isActive ? <Icon name="pause" /> : <Icon name="play" />}
      <span className="sr-only">{song.title}</span>
    </button>
  );

  if (variant === "playlist") {
    return (
      <article className="playlist-song">
        <Button
          variant="ghost"
          className="reorder"
          aria-label={`Move ${song.title} up`}
          disabled={!canMoveUp}
          onClick={onMoveUp}
          icon={<Icon name="up" />}
        />

        <Button
          variant="ghost"
          className="reorder"
          aria-label={`Move ${song.title} down`}
          disabled={!canMoveDown}
          onClick={onMoveDown}
          icon={<Icon name="down" />}
        />

        {cover}

        <div className="song-meta">
          <strong>{song.title}</strong>
          <span>{song.artist}</span>
        </div>

        <span className="duration">{formatDuration(song.duration)}</span>

        <Button
          variant="ghost"
          className="remove"
          aria-label={`Remove ${song.title} from playlist`}
          onClick={onRemove}
          icon={<Icon name="close" />}
        />
      </article>
    );
  }

  return (
    <article className="song-row">
      <span className="track-number">{String(index + 1).padStart(2, "0")}</span>

      {cover}

      <div className="song-meta">
        <strong>{song.title}</strong>
        <span>{song.artist}</span>
      </div>

      <span className="genre-pill">{song.genre}</span>

      <span className="duration">{formatDuration(song.duration)}</span>

      <Button
        variant="ghost"
        className="add-button"
        aria-label={
          added
            ? `${song.title} is already in the selected playlist`
            : `Add ${song.title} to selected playlist`
        }
        disabled={added}
        onClick={onAdd}
        icon={added ? undefined : <Icon name="plus" />}
      >
        {added ? "Added" : undefined}
      </Button>
    </article>
  );
}
