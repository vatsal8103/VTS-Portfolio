import { NextResponse } from 'next/server';

// Spotify API endpoints
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_NOW_PLAYING_URL = 'https://api.spotify.com/v1/me/player/currently-playing';
const SPOTIFY_RECENTLY_PLAYED_URL = 'https://api.spotify.com/v1/me/player/recently-played?limit=1';

// Cache for token to avoid frequent refreshes
let tokenCache: { access_token: string; expires_at: number } | null = null;

async function getAccessToken(): Promise<string> {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error('Spotify credentials not configured');
  }

  // Check if we have a valid cached token
  if (tokenCache && tokenCache.expires_at > Date.now() + 60000) {
    return tokenCache.access_token;
  }

  // Refresh token
  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch(SPOTIFY_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to refresh Spotify token: ${error}`);
  }

  const data = await response.json();
  tokenCache = {
    access_token: data.access_token,
    expires_at: Date.now() + data.expires_in * 1000,
  };

  return data.access_token;
}

async function fetchNowPlaying(accessToken: string) {
  const response = await fetch(SPOTIFY_NOW_PLAYING_URL, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
    // Short timeout for better UX
    signal: AbortSignal.timeout(5000),
  });

  if (response.status === 204 || response.status > 400) {
    // No content or error - nothing playing
    return null;
  }

  return response.json();
}

async function fetchRecentlyPlayed(accessToken: string) {
  const response = await fetch(SPOTIFY_RECENTLY_PLAYED_URL, {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function GET() {
  try {
    // Check if Spotify is configured
    if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET || !process.env.SPOTIFY_REFRESH_TOKEN) {
      return NextResponse.json(
        { error: 'Spotify not configured', isPlaying: false },
        { status: 503 }
      );
    }

    const accessToken = await getAccessToken();
    const nowPlaying = await fetchNowPlaying(accessToken);

    if (nowPlaying && nowPlaying.is_playing && nowPlaying.item) {
      const track = nowPlaying.item;
      return NextResponse.json({
        isPlaying: true,
        track: {
          name: track.name,
          artist: track.artists.map((a: { name: string }) => a.name).join(', '),
          album: track.album.name,
          albumArt: track.album.images[0]?.url || null,
          trackUrl: track.external_urls.spotify,
          progressMs: nowPlaying.progress_ms,
          durationMs: track.duration_ms,
        },
      });
    }

    // If nothing currently playing, try to get recently played
    const recentlyPlayed = await fetchRecentlyPlayed(accessToken);

    if (recentlyPlayed && recentlyPlayed.items && recentlyPlayed.items.length > 0) {
      const track = recentlyPlayed.items[0].track;
      return NextResponse.json({
        isPlaying: false,
        track: {
          name: track.name,
          artist: track.artists.map((a: { name: string }) => a.name).join(', '),
          album: track.album.name,
          albumArt: track.album.images[0]?.url || null,
          trackUrl: track.external_urls.spotify,
          progressMs: 0,
          durationMs: track.duration_ms,
        },
        lastPlayedAt: recentlyPlayed.items[0].played_at,
      });
    }

    return NextResponse.json({
      isPlaying: false,
      track: null,
    });
  } catch (error) {
    console.error('Now playing API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch now playing', isPlaying: false },
      { status: 500 }
    );
  }
}