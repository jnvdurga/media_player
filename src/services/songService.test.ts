import { describe, expect, it } from 'vitest'
import type { AxiosAdapter } from 'axios'
import { getSongs, validateSongs } from './songService'
import { axiosInstance, normalizeApiError, ApiError } from './api/axiosInstance'

describe('song service', () => {
  it('validates a valid song response', () => {
    const songs = [{ id: '1', title: 'One', artist: 'Artist', genre: 'Pop', duration: 200 }]
    expect(validateSongs(songs)).toEqual(songs)
  })

  it('rejects invalid, incomplete, duplicate, and non-positive song data', () => {
    expect(() => validateSongs({})).toThrow()
    expect(() => validateSongs([{ id: '1', title: '', artist: 'A', genre: 'Pop', duration: 100 }])).toThrow()
    expect(() => validateSongs([{ id: '1', title: 'A', artist: 'A', genre: 'Pop', duration: 100 }, { id: '1', title: 'B', artist: 'B', genre: 'Rock', duration: 200 }])).toThrow()
  })

  it('loads API tracks and preserves their audio preview URLs', async () => {
    const apiResponse = {
      resultCount: 1,
      results: [{
        trackId: 1,
        trackName: 'One',
        artistName: 'Artist',
        primaryGenreName: 'Pop',
        trackTimeMillis: 200000,
        previewUrl: 'https://audio.example/preview.mp4',
      }],
    }
    let requestedUrl: string | undefined
    let requestedParams: unknown
    const adapter: AxiosAdapter = async config => {
      requestedUrl = config.url
      requestedParams = config.params
      return {
        data: apiResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }
    }
    const previousAdapter = axiosInstance.defaults.adapter
    axiosInstance.defaults.adapter = adapter

    try {
      expect(await getSongs()).toEqual([{
        id: '1',
        title: 'One',
        artist: 'Artist',
        genre: 'Pop',
        duration: 200,
        audioUrl: 'https://audio.example/preview.mp4',
        artwork: undefined,
      }])
      expect(requestedUrl).toBe('')
      expect(requestedParams).toMatchObject({
        term: 'arijit singh',
        media: 'music',
        entity: 'song',
      })
      expect(axiosInstance.defaults.baseURL).toBe(import.meta.env.VITE_API)
    } finally {
      axiosInstance.defaults.adapter = previousAdapter
    }
  })

  it('normalizes API errors', () => {
    expect(normalizeApiError(new ApiError('Unavailable', 503))).toBeInstanceOf(ApiError)
    expect(normalizeApiError(new Error('Boom')).message).toBe('Boom')
  })

  it('creates and exports a configured shared Axios instance', () => {
    expect(axiosInstance.defaults.timeout).toBe(10000)
    expect(axiosInstance.defaults.headers.Accept).toBe('application/json')
  })
})
