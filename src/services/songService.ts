import type { Song } from "../types/song";
import { axiosInstance } from "./api/axiosInstance";

interface ApiTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  primaryGenreName?: string;
  trackTimeMillis: number;
  previewUrl?: string;
  artworkUrl100?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function mapApiTrack(value: unknown): Song {
  if (!isRecord(value)) {
    throw new Error("The song API returned invalid track data.");
  }

  const {
    trackId,
    trackName,
    artistName,
    primaryGenreName,
    trackTimeMillis,
    previewUrl,
    artworkUrl100,
  } = value as Partial<ApiTrack>;

  if (
    typeof trackId !== "number" ||
    typeof trackName !== "string" ||
    typeof artistName !== "string" ||
    typeof trackTimeMillis !== "number" ||
    !Number.isFinite(trackTimeMillis) ||
    trackTimeMillis <= 0
  ) {
    throw new Error("The song API returned an invalid track.");
  }

  return {
    id: String(trackId),
    title: trackName,
    artist: artistName,
    genre: typeof primaryGenreName === "string" ? primaryGenreName : "Unknown",
    duration: Math.floor(trackTimeMillis / 1000),
    audioUrl: typeof previewUrl === "string" ? previewUrl : undefined,
    artwork: typeof artworkUrl100 === "string" ? artworkUrl100 : undefined,
  };
}

// Validates our application's normalized Song[] data.
export function validateSongs(value: unknown): Song[] {
  if (!Array.isArray(value)) {
    throw new Error("The song library returned an invalid response.");
  }

  const ids = new Set<string>();
  const songs: Song[] = [];

  for (const item of value) {
    if (!isRecord(item)) {
      throw new Error("The song library contains invalid song data.");
    }

    const candidate = item as Partial<Song>;

    if (
      typeof candidate.id !== "string" ||
      !candidate.id.trim() ||
      typeof candidate.title !== "string" ||
      !candidate.title.trim() ||
      typeof candidate.artist !== "string" ||
      !candidate.artist.trim() ||
      typeof candidate.genre !== "string" ||
      !candidate.genre.trim() ||
      typeof candidate.duration !== "number" ||
      !Number.isFinite(candidate.duration) ||
      candidate.duration <= 0 ||
      ids.has(candidate.id)
    ) {
      throw new Error(
        "The song library contains invalid or duplicate song data.",
      );
    }

    ids.add(candidate.id);

    songs.push({
      id: candidate.id,
      title: candidate.title.trim(),
      artist: candidate.artist.trim(),
      genre: candidate.genre.trim(),
      duration: candidate.duration,
      audioUrl: candidate.audioUrl,
      artwork: candidate.artwork,
    });
  }

  return songs;
}

export async function getSongs(): Promise<Song[]> {
  try {
    const response = await axiosInstance.get<unknown>("", {
      params: {
        term: "arijit singh",
        media: "music",
        entity: "song",
        limit: 20,
        country: "in",
      },
    });

    if (!isRecord(response.data) || !Array.isArray(response.data.results)) {
      throw new Error("The song API returned an invalid response.");
    }

    return validateSongs(response.data.results.map(mapApiTrack));
  } catch (error) {
    if (error instanceof Error) throw error;

    throw new Error("The song library could not be loaded.");
  }
}
