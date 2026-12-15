// One-time setup: get a Spotify refresh token for the Now Playing widget.
//
// 1. In the Spotify developer dashboard, add this Redirect URI to your app:
//      http://127.0.0.1:8888/callback
// 2. Put SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env.local
// 3. Run: npm run spotify:auth   and open the link it prints.
//
// After you approve, the refresh token is written into .env.local for you
// (it's never printed). Copy all three values into Vercel's settings too.
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ENV_FILE = ".env.local";
const PORT = 8888;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/callback`;
const SCOPES = "user-read-currently-playing user-read-recently-played";

const envText = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, "utf8") : "";
const env = Object.fromEntries(
  envText
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/))
    .filter(Boolean)
    .map(([, k, v]) => [k, v.replace(/^["']|["']$/g, "")]),
);

const clientId = env.SPOTIFY_CLIENT_ID;
const clientSecret = env.SPOTIFY_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error(`Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to ${ENV_FILE} first.`);
  process.exit(1);
}

const state = randomBytes(16).toString("hex");
const authUrl =
  "https://accounts.spotify.com/authorize?" +
  new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: SCOPES,
    redirect_uri: REDIRECT_URI,
    state,
  });

function saveRefreshToken(token) {
  const line = `SPOTIFY_REFRESH_TOKEN=${token}`;
  const next = /^SPOTIFY_REFRESH_TOKEN=.*$/m.test(envText)
    ? envText.replace(/^SPOTIFY_REFRESH_TOKEN=.*$/m, line)
    : `${envText.replace(/\s*$/, "")}\n${line}\n`;
  writeFileSync(ENV_FILE, next);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  if (url.pathname !== "/callback") {
    res.writeHead(404).end();
    return;
  }
  const finish = (status, message) => {
    res.writeHead(status, { "Content-Type": "text/plain" }).end(message);
    console.log(message);
    server.close();
  };

  if (url.searchParams.get("state") !== state) return finish(400, "State mismatch. Run the script again.");
  const code = url.searchParams.get("code");
  if (!code) return finish(400, `Spotify said: ${url.searchParams.get("error") ?? "no code"}`);

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI }),
  });
  const data = await tokenRes.json();
  if (!tokenRes.ok || !data.refresh_token) {
    return finish(500, `Token exchange failed: ${data.error_description ?? data.error ?? tokenRes.status}`);
  }

  saveRefreshToken(data.refresh_token);
  finish(200, `Done. SPOTIFY_REFRESH_TOKEN saved to ${ENV_FILE}. You can close this tab and restart npm run dev.`);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("Open this link, log in to Spotify and approve:\n");
  console.log(authUrl + "\n");
  console.log(`Waiting for Spotify to redirect to ${REDIRECT_URI} ...`);
});
