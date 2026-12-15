// Vercel serverless function: GET /api/now-playing
// Returns what's playing on your Spotify right now, or the last track
// played. The client secret and refresh token stay here on the server;
// the browser only ever sees the track info below.
//
// Needs three environment variables (in .env.local for `npm run dev`,
// and in the Vercel project settings for the live site):
//   SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN
// Run `npm run spotify:auth` once to get the refresh token.

export type NowPlaying = {
  isPlaying: boolean; // false = this is the last played track
  title: string;
  artist: string;
  album: string;
  albumArt: string | null;
  url: string;
  previewUrl: string | null; // 30s MP3 clip, when Spotify provides one
  trackId: string;
};

type SpotifyTrack = {
  id: string;
  name: string;
  preview_url?: string | null;
  external_urls: { spotify: string };
  artists: { name: string }[];
  album: { name: string; images: { url: string; width: number }[] };
};

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API = "https://api.spotify.com/v1/me/player";

async function getAccessToken() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  const refresh = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!id || !secret || !refresh) return null;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

function toNowPlaying(track: SpotifyTrack, isPlaying: boolean): NowPlaying {
  // Smallest image that's still at least 128px wide.
  const images = [...track.album.images].sort((a, b) => a.width - b.width);
  const art = images.find((i) => i.width >= 128) ?? images.at(-1);
  return {
    isPlaying,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(", "),
    album: track.album.name,
    albumArt: art?.url ?? null,
    url: track.external_urls.spotify,
    previewUrl: track.preview_url ?? null,
    trackId: track.id,
  };
}

const json = (body: unknown, status = 200, cacheSeconds = 30) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      // Vercel's CDN serves one answer to everyone for 30s, so visitors
      // don't each hit Spotify.
      "Cache-Control": `public, s-maxage=${cacheSeconds}, stale-while-revalidate=60`,
    },
  });

export async function GET() {
  try {
    const token = await getAccessToken();
    if (!token) return json({ error: "Spotify is not configured" }, 503, 0);
    const auth = { headers: { Authorization: `Bearer ${token}` } };

    // 200 with a track while something is playing (or paused); 204 when idle.
    const now = await fetch(`${API}/currently-playing`, auth);
    if (now.status === 200) {
      const data = (await now.json()) as { is_playing: boolean; item: SpotifyTrack | null };
      // item is null for ads; it's an episode for podcasts (no artists).
      if (data.item?.artists) return json(toNowPlaying(data.item, data.is_playing));
    }

    const recent = await fetch(`${API}/recently-played?limit=1`, auth);
    if (recent.ok) {
      const data = (await recent.json()) as { items: { track: SpotifyTrack }[] };
      if (data.items[0]) return json(toNowPlaying(data.items[0].track, false));
    }
    return json(null);
  } catch (err) {
    console.error(err);
    return json({ error: "Spotify request failed" }, 502, 0);
  }
}
