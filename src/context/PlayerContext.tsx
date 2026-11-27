import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Song } from "../types/song";

interface PlayerContextValue {
  currentSongId: string | null;
  isPlaying: boolean;
  syncPlaylist: (songs: Song[]) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  playSong: (songId: string, audioUrl?: string) => void;
}

export const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentSongId, setCurrentSongId] = useState<string | null>(null);
  const [queueSongs, setQueueSongs] = useState<Song[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const playSong = useCallback(async (songId: string, url?: string) => {
    const audio = audioRef.current;
    setCurrentSongId(songId);

    if (!url) {
      audio?.pause();
      setAudioUrl(null);
      setIsPlaying(false);
      return;
    }

    if (!audio) return;
    setAudioUrl(url);
    audio.src = url;
    audio.load();

    try {
      await audio.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Audio playback failed:", error);
      setIsPlaying(false);
    }
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audioUrl) {
      const currentSong = queueSongs.find((song) => song.id === currentSongId);
      if (currentSong?.audioUrl) {
        await playSong(currentSong.id, currentSong.audioUrl);
      }
      return;
    }
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch (error) {
        console.error("Audio playback failed:", error);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const syncPlaylist = (songs: Song[]) => {
    setQueueSongs(songs);

    setCurrentSongId((previous) => {
      if (songs.some((song) => song.id === previous)) {
        return previous;
      }

      return songs[0]?.id ?? null;
    });

    if (!songs.length) {
      audioRef.current?.pause();
      setIsPlaying(false);
      setAudioUrl(null);
    }
  };

  const playAdjacentSong = useCallback(
    (direction: 1 | -1) => {
      if (!queueSongs.length) return;

      const currentIndex = queueSongs.findIndex(
        (song) => song.id === currentSongId,
      );

      const nextIndex =
        currentIndex === -1
          ? 0
          : (currentIndex + direction + queueSongs.length) % queueSongs.length;

      const song = queueSongs[nextIndex];

      if (song?.audioUrl) {
        void playSong(song.id, song.audioUrl);
      } else if (song) {
        audioRef.current?.pause();
        setCurrentSongId(song.id);
        setAudioUrl(null);
        setIsPlaying(false);
      }
    },
    [queueSongs, currentSongId, playSong],
  );

  const next = useCallback(() => {
    playAdjacentSong(1);
  }, [playAdjacentSong]);

  const previous = useCallback(() => {
    playAdjacentSong(-1);
  }, [playAdjacentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => next();
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
    };
  }, [next]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        currentSongId,
        isPlaying,
        syncPlaylist,
        toggle,
        next,
        previous,
        playSong,
      }}
    >
      <audio ref={audioRef} preload="none" />
      {children}
    </PlayerContext.Provider>
  );
}
