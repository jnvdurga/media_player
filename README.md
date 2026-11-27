# Melody - Music Playlist Manager

A polished, responsive React music playlist manager. It loads a local song catalog, supports search and genre filters, manages persistent playlists, reorders songs, and includes a simulated player.

## Features

- Axios-powered song library loaded from `public/songs.json`
- Combined title/artist search and genre filtering
- Playlist creation, renaming, deletion, and song management
- Duplicate-name and duplicate-song protection
- Move-up/move-down playlist ordering
- Persistent playlists through versioned localStorage
- Simulated previous, play/pause, and next controls
- Loading, empty, error, validation, and confirmation states
- Responsive desktop, tablet, and mobile layouts
- Accessible labels, focus styles, modal keyboard handling, and semantic controls
- Centralized Axios instance with request/response interceptors
- Typed, runtime-validated song API service

## Technology

- React 19
- TypeScript
- Vite
- Tailwind CSS
- Axios
- React Context and hooks
- Vitest and React Testing Library

## Project structure

```text
src/
  app/                 Application providers
  components/          Error boundary
  context/             Playlist and player state
  hooks/               Reusable context and storage hooks
  services/            localStorage and persistence logic
  types/               Shared TypeScript models
  utils/               Formatting and validation utilities
  App.tsx              Main application interface
  index.css            Responsive visual system
public/songs.json       Song catalog
```

## Installation

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run test
npm run preview
```

## Persistence

Playlists are stored under the versioned key `music-playlist-manager:v1`. Stored values are validated and normalized before use. Invalid JSON or unexpected structures recover with an empty playlist list and a visible error notification. Storage write failures are reported without crashing the application.

## Player behavior

The player is a playback-state simulation; it does not play real audio. It follows the selected playlist, starts with the playlist's first song, retains a current song when it remains in the playlist, and pauses for an empty playlist.

## Screenshots

Screenshots are intentionally not included. Add images for desktop, tablet, and mobile views here before final submission.

## Assumptions

- Song artwork is represented with generated color covers because no external artwork assets are required.
- Search is case-insensitive and matches title or artist text.
- The player advances or rewinds within the selected playlist; boundary controls remain usable and stop at the first or last track.

## Known limitations

- Audio playback is simulated.
- The catalog is a static local JSON asset.
- Browser storage is device/profile specific.

## Future improvements

- Real audio streaming and waveform progress
- Drag-and-drop reordering
- Playlist artwork uploads
- Cloud synchronization and account data
- Expanded automated end-to-end testing

## Deployment

Deploy the contents of `dist` to Vercel or Netlify.

```bash
npm run build
```

For Vercel, select the repository and use `npm run build` as the build command with `dist` as the output directory. For Netlify, use the same build command and publish directory.
