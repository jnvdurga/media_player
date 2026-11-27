export interface Song {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: number;
  audioUrl?: string;
  artwork?: string;
}
