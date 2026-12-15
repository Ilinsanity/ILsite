# ILsite

My personal portfolio, designed to feel like the pause menu from *Persona 3 Reload*: deep-blue "sea" backdrop, slanted menu text, pink-and-white shard highlights, and a circular reveal between pages.

Built with React, TypeScript, Vite, Tailwind CSS and anime.js. Deployed on Vercel.

## Features

- **Main menu**: About, Experience, Projects and Contact, with the pulsing triangle highlight, keyboard navigation (↑ ↓ Enter) and a help line for the selected item.
- **Date and moon HUD**: today's date, a P3-style time of day (it shows *Dark Hour* between midnight and 1am) and the real moon phase.
- **"I'm listening to"**: what I'm playing on Spotify right now, or the last track played. Click the album art to hear a 30-second preview.
- **Section screens** in the game's menu styles: a status screen (About), a quest log (Experience), an item list (Projects) and a system menu (Contact). Cards flip in as you change selection.
- **Circle-wipe transitions** between the menu and each section. Esc goes back.
- **Menu sound effects**: off by default, toggled from the speaker button in the top right.
- **Responsive**: works on phone, tablet and desktop, and respects the system's reduced-motion setting.

## Running locally

Requires Node 20.19+ or 22.12+ (Vite 8).

```bash
npm install
npm run dev
```

Then open http://localhost:5173. The Spotify card stays hidden until it's set up (below); everything else works without it.

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload. Also serves `/api/now-playing` |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint |
| `npm run spotify:auth` | One-time Spotify login that saves a refresh token (see below) |

## Spotify "I'm listening to" setup

The card is backed by a small serverless function, [`api/now-playing.ts`](api/now-playing.ts). It is the only place the Spotify client secret is used; the browser only ever receives track info.

1. Create an app in the [Spotify developer dashboard](https://developer.spotify.com/dashboard) and add this Redirect URI:
   ```
   http://127.0.0.1:8888/callback
   ```
2. Copy `.env.example` to `.env.local` and fill in `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`. `.env.local` is git-ignored.
3. Run `npm run spotify:auth` and open the link it prints. After you approve, it writes `SPOTIFY_REFRESH_TOKEN` into `.env.local` for you.
4. Restart `npm run dev`.

The app asks Spotify only for `user-read-currently-playing` and `user-read-recently-played`.

> Never prefix these variables with `VITE_`. Vite would bundle them into the browser code.

## Deploying (Vercel)

Import the repo into Vercel. It detects Vite automatically and turns `api/now-playing.ts` into a serverless function. Then add the three `SPOTIFY_*` variables under **Project → Settings → Environment Variables** and redeploy.

Vercel's CDN caches the Spotify response for 30 seconds, so visitors don't each call Spotify.

## Editing content

All the text lives in [`src/data/content.ts`](src/data/content.ts): profile and bio, skill bars, jobs and education, projects, and contact links. The section components read from it, so most updates don't need any layout changes.

## Project layout

```
api/now-playing.ts        Spotify serverless function
scripts/spotify-auth.mjs  One-time refresh-token helper
public/fonts, images, sfx Fonts, portrait, sound effects (.ogg + .mp3)
src/
  Apppersona.tsx          App shell: page state, circle-wipe transition, Esc to go back
  data/content.ts         All site text
  sfx.ts                  Sound effects and the mute setting
  components/
    p3menu.tsx            Main menu, date/moon HUD, portrait panel
    nowplaying.tsx        Spotify card and preview player
    about.tsx, work.tsx, projects.tsx, contact.tsx   Section screens
    p3ui.tsx              Shared pieces: titles, list rows, panels, backdrop, key hints
    p3hooks.ts            Entrance animations and arrow-key list navigation
```

To change animation timing, start with the circle reveal constants at the top of `Apppersona.tsx`, the entrance settings in `p3menu.tsx` and `p3hooks.ts`, and the keyframes in `src/index.css`.

## Credits

- UI sound effects: [Interface Sounds](https://kenney.nl/assets/interface-sounds) by Kenney (CC0).
- Visual style inspired by *Persona 3 Reload*. This is a fan-made design and is not affiliated with or endorsed by Atlus or SEGA. No game assets or music are used.
