import { useEffect, useMemo, useState } from "react";
import { useSongs } from "./hooks/useSongs";
import { usePlaylists } from "./hooks/usePlaylists";
import { usePlayer } from "./hooks/usePlayer";
import { Icon } from "./components/ui/Icon";
import { Button } from "./components/ui/Button";
import { Input } from "./components/ui/Input";
import { Modal } from "./components/ui/Modal";
import { EmptyState } from "./components/ui/EmptyState";
import { ErrorState } from "./components/ui/ErrorState";
import { SongRow } from "./components/songs/SongRow";
import { PlaylistCard } from "./components/playlists/PlaylistCard";
import { PlayerBar } from "./components/player/PlayerBar";
import { formatPlaylistDuration } from "./utils/playlistUtils";

type ModalType = "create" | "rename" | "delete" | null;

function App() {
  const { songs, loading, error, retry } = useSongs();
  const playlists = usePlaylists();
  const player = usePlayer();
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("All genres");
  const [navOpen, setNavOpen] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);
  const [name, setName] = useState("");
  const [validation, setValidation] = useState("");

  useEffect(() => {
    player.syncPlaylist(songs);
  }, [songs]); // eslint-disable-line react-hooks/exhaustive-deps

  const genres = useMemo(
    () => [
      "All genres",
      ...Array.from(new Set(songs.map((song) => song.genre))).sort(),
    ],
    [songs],
  );
  const filtered = useMemo(
    () =>
      songs.filter(
        (song) =>
          (genre === "All genres" || song.genre === genre) &&
          `${song.title} ${song.artist}`
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [songs, genre, search],
  );
  const findSong = (id: string) => songs.find((song) => song.id === id);
  const currentSong = player.currentSongId
    ? findSong(player.currentSongId)
    : undefined;

  const handlePlay = (songId: string) => {
    const song = findSong(songId);
    if (!song) return;

    if (player.currentSongId === songId && player.isPlaying) {
      player.toggle();
    } else {
      player.playSong(song.id, song.audioUrl);
    }
  };

  const openModal = (type: ModalType) => {
    setValidation("");
    setName(type === "rename" ? (playlists.selectedPlaylist?.name ?? "") : "");
    setModal(type);
  };
  const submitName = () => {
    const result =
      modal === "rename"
        ? playlists.renamePlaylist(playlists.selectedId, name)
        : playlists.createPlaylist(name);
    if (!result.ok) {
      setValidation(result.message);
      return;
    }
    setModal(null);
  };

  return (
    <div className="app-shell">
      {playlists.storageError && (
        <div className="storage-alert" role="alert">
          {playlists.storageError}
        </div>
      )}
      <aside className={`sidebar ${navOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <span />
          </span>
          <span>Melody</span>
        </div>
        <Button
          variant="ghost"
          className="close-nav"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
          icon={<Icon name="close" />}
        />
        <nav className="primary-nav" aria-label="Main navigation">
          <Button
            variant="ghost"
            className="nav-item active"
            icon={<Icon name="grid" />}
          >
            Discover
          </Button>
          <Button
            variant="ghost"
            className="nav-item"
            icon={<Icon name="search" />}
          >
            Browse
          </Button>
        </nav>
        <div className="playlist-heading">
          <span>YOUR PLAYLISTS</span>
          <Button
            variant="ghost"
            aria-label="Create playlist"
            onClick={() => openModal("create")}
            icon={<Icon name="plus" />}
          />
        </div>
        <div className="playlist-nav">
          {playlists.playlists.length === 0 && (
            <p className="sidebar-empty">Create your first playlist</p>
          )}
          {playlists.playlists.map((playlist) => (
            <PlaylistCard
              key={playlist.id}
              playlist={playlist}
              songs={songs}
              selected={playlists.selectedId === playlist.id}
              onSelect={() => {
                playlists.selectPlaylist(playlist.id);
                setNavOpen(false);
              }}
            />
          ))}
        </div>
      </aside>
      {navOpen && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setNavOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <Button
            variant="ghost"
            className="menu-button"
            aria-label="Open navigation"
            onClick={() => setNavOpen(true)}
            icon={<Icon name="menu" />}
          />
          <Input
            id="song-search"
            className="top-search"
            label=""
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search songs or artists"
          />
          <Button
            variant="primary"
            className="create-button"
            onClick={() => openModal("create")}
            icon={<Icon name="plus" />}
          >
            New playlist
          </Button>
        </header>
        <div className="content-scroll">
          <section className="library-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">SONG LIBRARY</p>
                <h1>Discover music</h1>
              </div>
              <select
                aria-label="Filter by genre"
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
              >
                {genres.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>
            {loading && (
              <div className="loading-grid" aria-label="Loading songs">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div className="skeleton" key={item} />
                ))}
              </div>
            )}
            {!loading && error && (
              <ErrorState message={error} onRetry={() => void retry()} />
            )}
            {!loading && !error && songs.length === 0 && (
              <EmptyState
                title="No songs in the library"
                description="The song catalog is currently empty."
              />
            )}
            {!loading &&
              !error &&
              songs.length > 0 &&
              filtered.length === 0 && (
                <EmptyState
                  title="No results found"
                  description="Try another search or genre."
                  actionLabel="Clear filters"
                  onAction={() => {
                    setSearch("");
                    setGenre("All genres");
                  }}
                />
              )}
            {!loading && !error && filtered.length > 0 && (
              <div className="song-list">
                {filtered.map((song, index) => (
                  <SongRow
                    key={song.id}
                    song={song}
                    index={index}
                    added={playlists.selectedPlaylist?.songIds.includes(
                      song.id,
                    )}
                    onAdd={() =>
                      playlists.selectedPlaylist &&
                      playlists.addSong(playlists.selectedId, song.id)
                    }
                    isCurrentSong={player.currentSongId === song.id}
                    isPlaying={player.isPlaying}
                    onPlay={() => handlePlay(song.id)}
                  />
                ))}
              </div>
            )}
          </section>

          {playlists.selectedPlaylist && (
            <section className="playlist-details">
              <div className="details-heading">
                <div>
                  <p className="eyebrow">PLAYLIST</p>
                  <h2>{playlists.selectedPlaylist.name}</h2>
                  <p className="playlist-summary">
                    {playlists.selectedPlaylist.songIds.length} songs ·{" "}
                    {formatPlaylistDuration(
                      playlists.selectedPlaylist.songIds,
                      songs,
                    )}
                  </p>
                </div>
                <div className="details-actions">
                  <Button
                    variant="ghost"
                    aria-label="Rename playlist"
                    onClick={() => openModal("rename")}
                    icon={<Icon name="edit" />}
                  />
                  <Button
                    variant="ghost"
                    className="danger"
                    aria-label="Delete playlist"
                    onClick={() => openModal("delete")}
                    icon={<Icon name="trash" />}
                  />
                </div>
              </div>
              {playlists.selectedPlaylist.songIds.length === 0 ? (
                <EmptyState
                  title="This playlist is empty"
                  description="Add songs from the library above."
                />
              ) : (
                <div className="playlist-songs">
                  {playlists.selectedPlaylist.songIds.map((id, index) => {
                    const song = findSong(id);
                    if (!song) return null;
                    return (
                      <SongRow
                        key={id}
                        song={song}
                        index={index}
                        variant="playlist"
                        canMoveUp={index > 0}
                        canMoveDown={
                          index < playlists.selectedPlaylist!.songIds.length - 1
                        }
                        onMoveUp={() =>
                          playlists.moveSong(playlists.selectedId, id, -1)
                        }
                        onMoveDown={() =>
                          playlists.moveSong(playlists.selectedId, id, 1)
                        }
                        onRemove={() =>
                          playlists.removeSong(playlists.selectedId, id)
                        }
                        isCurrentSong={player.currentSongId === song.id}
                        isPlaying={player.isPlaying}
                        onPlay={() => handlePlay(song.id)}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <PlayerBar
        currentSong={currentSong}
        canPlay={Boolean(currentSong?.audioUrl)}
        isPlaying={player.isPlaying}
        onToggle={player.toggle}
        onNext={player.next}
        onPrevious={player.previous}
      />

      <Modal
        open={modal !== null}
        title={
          modal === "delete"
            ? "Delete playlist?"
            : modal === "rename"
              ? "Rename playlist"
              : "Create playlist"
        }
        confirmLabel={
          modal === "delete"
            ? "Delete playlist"
            : modal === "rename"
              ? "Save changes"
              : "Create playlist"
        }
        danger={modal === "delete"}
        onCancel={() => setModal(null)}
        onConfirm={() =>
          modal === "delete"
            ? (playlists.deletePlaylist(playlists.selectedId), setModal(null))
            : submitName()
        }
      >
        {modal === "delete" ? (
          <p>
            Are you sure you want to delete{" "}
            <strong>{playlists.selectedPlaylist?.name}</strong>? This cannot be
            undone.
          </p>
        ) : (
          <Input
            id="playlist-name"
            label="Playlist name"
            autoFocus
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={validation}
            placeholder="My playlist"
          />
        )}
      </Modal>
    </div>
  );
}

export default App;
