import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as songService from './services/songService'
import App from './App'
import { AppProviders } from './app/AppProviders'
import { PLAYLIST_STORAGE_KEY } from './constants/storageKeys'

vi.mock('./services/songService')

const songs = [
  { id: '1', title: 'Neon Horizon', artist: 'Luna Miles', genre: 'Synthwave', duration: 224 },
  { id: '2', title: 'Golden Hour', artist: 'Sienna Ray', genre: 'Pop', duration: 203 },
]

function renderApp() {
  return render(<AppProviders><App /></AppProviders>)
}

async function createPlaylist(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getAllByRole('button', { name: 'New playlist' })[0])
  await user.type(screen.getByPlaceholderText('My playlist'), name)
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Create playlist' }))
}

describe('Music Playlist Manager', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.mocked(songService.getSongs).mockResolvedValue(songs)
  })

  it('searches songs by title or artist', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await user.type(screen.getByPlaceholderText('Search songs or artists'), 'Sienna')
    const library = screen.getByRole('heading', { name: 'Discover music' }).closest('section')
    if (!library) throw new Error('Song library is missing')
    expect(within(library).queryAllByText('Neon Horizon')).toHaveLength(0)
    expect(await within(library).findByText('Golden Hour', { selector: 'strong' })).toBeInTheDocument()
  })

  it('filters songs by genre', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await user.selectOptions(screen.getByLabelText('Filter by genre'), 'Pop')
    const library = screen.getByRole('heading', { name: 'Discover music' }).closest('section')
    if (!library) throw new Error('Song library is missing')
    expect(within(library).getByText('Golden Hour', { selector: 'strong' })).toBeInTheDocument()
    expect(within(library).queryAllByText('Neon Horizon')).toHaveLength(0)
  })

  it('shows no results state', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await user.type(screen.getByPlaceholderText('Search songs or artists'), 'does not exist')
    expect(await screen.findByText('No results found')).toBeInTheDocument()
  })

  it('shows loading and empty-library states', async () => {
    let resolveSongs: (value: typeof songs) => void = () => {}
    vi.mocked(songService.getSongs).mockImplementationOnce(
      () => new Promise(resolve => { resolveSongs = resolve }),
    )
    renderApp()
    expect(screen.getByLabelText('Loading songs')).toBeInTheDocument()
    await act(async () => resolveSongs([]))
    expect(await screen.findByText('No songs in the library')).toBeInTheDocument()
  })

  it('shows library errors and retries loading', async () => {
    const user = userEvent.setup()
    vi.mocked(songService.getSongs)
      .mockRejectedValueOnce(new Error('Library unavailable'))
      .mockResolvedValueOnce(songs)
    renderApp()

    expect(await screen.findByRole('alert')).toHaveTextContent('Library unavailable')
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await within(screen.getByRole('contentinfo')).findByText('Neon Horizon')).toBeInTheDocument()
  })

  it('creates a playlist and prevents duplicate names', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await createPlaylist(user, 'Favorites')
    expect(await screen.findAllByText('Favorites')).toHaveLength(2)

    await user.click(screen.getAllByRole('button', { name: 'New playlist' })[0])
    await user.type(screen.getByPlaceholderText('My playlist'), 'favorites')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Create playlist' }))
    expect(screen.getByRole('alert')).toHaveTextContent('already exists')
    expect(screen.getAllByText('Favorites')).toHaveLength(2)
  })

  it('requires a playlist name and validates renames', async () => {
    const user = userEvent.setup()
    const app = renderApp()
    await screen.findAllByText('Neon Horizon')
    await user.click(screen.getAllByRole('button', { name: 'New playlist' })[0])
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Create playlist' }))
    expect(screen.getByRole('alert')).toHaveTextContent('required')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))

    await createPlaylist(user, 'Favorites')
    await createPlaylist(user, 'Road trip')
    await user.click(screen.getByRole('button', { name: /Favorites/ }))
    expect(screen.getByRole('heading', { name: 'Favorites' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Road trip/ }))
    await user.click(screen.getByRole('button', { name: 'Rename playlist' }))
    const input = screen.getByLabelText('Playlist name')
    await user.clear(input)
    await user.type(input, 'Favorites')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save changes' }))
    expect(screen.getByRole('alert')).toHaveTextContent('already exists')

    await user.clear(input)
    await user.type(input, 'Weekend')
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('heading', { name: 'Weekend' })).toBeInTheDocument()

    app.unmount()
    renderApp()
    expect(await screen.findByRole('button', { name: /Weekend/ })).toBeInTheDocument()
  }, 10000)

  it('cancels playlist deletion and confirms it only on approval', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await createPlaylist(user, 'Temporary')

    await user.click(screen.getByRole('button', { name: 'Delete playlist' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
    expect(screen.getAllByText('Temporary')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Delete playlist' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete playlist' }))
    await waitFor(() => expect(screen.queryByText('Temporary')).not.toBeInTheDocument())
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(PLAYLIST_STORAGE_KEY) ?? '[]')).toEqual([])
    })
    expect(screen.getByText('Create your first playlist')).toBeInTheDocument()
  })

  it('adds, reorders, removes, and persists songs without removing them from the library', async () => {
    const user = userEvent.setup()
    let app = renderApp()
    await screen.findAllByText('Neon Horizon')
    await createPlaylist(user, 'Favorites')

    await user.click(screen.getByRole('button', { name: 'Add Neon Horizon to selected playlist' }))
    await user.click(screen.getByRole('button', { name: 'Add Golden Hour to selected playlist' }))
    const details = screen.getByRole('heading', { name: 'Favorites' }).closest('section')
    if (!details) throw new Error('Playlist details are missing')
    expect(within(details).getByText('2 songs · 7 min 7 sec')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Neon Horizon is already in the selected playlist' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Move Golden Hour up' }))
    expect(Array.from(details.querySelectorAll('.playlist-song .song-meta strong')).map(node => node.textContent))
      .toEqual(['Golden Hour', 'Neon Horizon'])

    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(PLAYLIST_STORAGE_KEY) ?? '[]')[0].songIds).toEqual(['2', '1'])
    })
    app.unmount()
    app = renderApp()
    expect(await screen.findByRole('heading', { name: 'Favorites' })).toBeInTheDocument()
    const restoredDetails = screen.getByRole('heading', { name: 'Favorites' }).closest('section')
    if (!restoredDetails) throw new Error('Restored playlist details are missing')
    expect(Array.from(restoredDetails.querySelectorAll('.playlist-song .song-meta strong')).map(node => node.textContent))
      .toEqual(['Golden Hour', 'Neon Horizon'])

    await user.click(within(restoredDetails).getByRole('button', { name: 'Remove Neon Horizon from playlist' }))
    expect(within(restoredDetails).getByText('1 songs · 3 min 23 sec')).toBeInTheDocument()
    expect(screen.getAllByText('Neon Horizon').length).toBeGreaterThan(0)
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem(PLAYLIST_STORAGE_KEY) ?? '[]')).toEqual([
        { id: expect.any(String), name: 'Favorites', songIds: ['2'] },
      ])
    })

    app.unmount()
    renderApp()
    expect(await screen.findByRole('heading', { name: 'Favorites' })).toBeInTheDocument()
    const finalDetails = screen.getByRole('heading', { name: 'Favorites' }).closest('section')
    if (!finalDetails) throw new Error('Restored playlist details are missing')
    expect(within(finalDetails).getByText('1 songs · 3 min 23 sec')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove Golden Hour from playlist' })).toBeInTheDocument()
  })

  it('keeps the first and last song at their reorder boundaries', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findAllByText('Neon Horizon')
    await createPlaylist(user, 'Favorites')
    await user.click(screen.getByRole('button', { name: 'Add Neon Horizon to selected playlist' }))
    await user.click(screen.getByRole('button', { name: 'Add Golden Hour to selected playlist' }))

    expect(screen.getByRole('button', { name: 'Move Neon Horizon up' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Move Golden Hour down' })).toBeDisabled()
  })

  it('does not report playback for songs without audio previews', async () => {
    renderApp()
    await screen.findAllByText('Neon Horizon')
    const playerBar = screen.getByRole('contentinfo')

    expect(await within(playerBar).findByText('Neon Horizon')).toBeInTheDocument()
    expect(within(playerBar).getByRole('button', { name: 'Play' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Play Neon Horizon' })).toBeDisabled()
  })

  it('starts playback from an API song preview URL', async () => {
    const user = userEvent.setup()
    const previewSong = {
      ...songs[0],
      audioUrl: 'https://audio.example/preview.mp4',
    }
    vi.mocked(songService.getSongs).mockResolvedValueOnce([previewSong])
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
    const load = vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
    renderApp()
    await screen.findAllByText('Neon Horizon')

    const playerBar = screen.getByRole('contentinfo')
    await user.click(within(playerBar).getByRole('button', { name: 'Play' }))

    expect(play).toHaveBeenCalled()
    expect(load).toHaveBeenCalled()
    expect(within(playerBar).getByRole('button', { name: 'Pause' })).toBeInTheDocument()
    play.mockRestore()
    load.mockRestore()
  })
})
