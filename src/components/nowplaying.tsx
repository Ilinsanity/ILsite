import { useEffect, useRef, useState } from "react";

// Same shape as api/now-playing.ts returns.
type NowPlayingData = {
  isPlaying: boolean;
  title: string;
  artist: string;
  album: string;
  albumArt: string | null;
  url: string;
  previewUrl: string | null;
  trackId: string;
};

const POLL_MS = 30_000;

function useNowPlaying() {
  const [data, setData] = useState<NowPlayingData | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (document.hidden) return; // don't poll from a background tab
      try {
        const res = await fetch("/api/now-playing");
        const body = res.ok ? ((await res.json()) as NowPlayingData | null) : null;
        if (!cancelled) setData(body && body.title ? body : null);
      } catch {
        if (!cancelled) setData(null);
      }
    };
    load();
    const id = setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  return data;
}

function EqBars() {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="p3-eq w-[3px] bg-p3rpink" style={{ animationDelay: `${i * -0.25}s` }} />
      ))}
    </span>
  );
}

function SampleIcon({ state }: { state: "play" | "pause" | "close" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true">
      {state === "play" && <path d="M7 4.5v15l13-7.5z" />}
      {state === "pause" && <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}
      {state === "close" && <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

// "I'm listening to" card for the menu HUD. Renders nothing until Spotify
// is configured and has something to show.
//
// The album art is a play button for a sample. If the API returns a 30s
// preview clip it plays directly; otherwise (Spotify no longer gives new
// apps preview clips) it opens Spotify's embedded player below the card,
// which plays a 30s preview for logged-out visitors.
function NowPlaying() {
  const np = useNowPlaying();
  // The track whose sample is open, held so a poll that changes the song
  // doesn't swap the player out mid-listen.
  const [sample, setSample] = useState<NowPlayingData | null>(null);
  const [clipPlaying, setClipPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Stop any clip when the card unmounts (leaving the menu).
  useEffect(() => () => audioRef.current?.pause(), []);

  if (!np) return null;
  const open = sample?.trackId === np.trackId;

  const toggleSample = () => {
    if (np.previewUrl) {
      if (!audioRef.current || audioRef.current.src !== np.previewUrl) {
        audioRef.current?.pause();
        audioRef.current = new Audio(np.previewUrl);
        audioRef.current.volume = 0.6;
        audioRef.current.onended = () => setClipPlaying(false);
      }
      if (clipPlaying) {
        audioRef.current.pause();
        setClipPlaying(false);
      } else {
        audioRef.current.currentTime = 0;
        audioRef.current.play().then(() => setClipPlaying(true), () => setClipPlaying(false));
      }
      return;
    }
    setSample(open ? null : np);
  };
  const active = np.previewUrl ? clipPlaying : open;

  return (
    <div className="p3-fade mt-4 w-[min(330px,80vw)] normal-case not-italic">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSample}
          aria-pressed={active}
          aria-label={!active ? `Play a sample of ${np.title}` : np.previewUrl ? "Pause sample" : "Close sample player"}
          className="group/art relative h-14 w-14 shrink-0 cursor-pointer -rotate-6 border-2 border-white bg-bg1 shadow-[3px_3px_0_#fd77d9] outline-none ring-p3rpink transition-transform hover:rotate-0 hover:scale-105 focus-visible:ring-2"
        >
          {np.albumArt && <img src={np.albumArt} alt="" className="h-full w-full object-cover" />}
          <span
            className={`absolute inset-0 flex items-center justify-center bg-bg1/55 text-white transition-opacity ${
              active ? "opacity-100" : "opacity-0 group-hover/art:opacity-100 group-focus-visible/art:opacity-100"
            }`}
          >
            <SampleIcon state={!active ? "play" : np.previewUrl ? "pause" : "close"} />
          </span>
        </button>

        <a
          href={np.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${np.isPlaying ? "I'm listening to" : "Last listened to"}: ${np.title} by ${np.artist}. Open on Spotify`}
          className="group min-w-0 -skew-x-6 bg-bg1/70 px-3 py-1.5 outline-none transition-colors hover:bg-white focus-visible:bg-white"
        >
          <span className="flex items-center gap-2 whitespace-nowrap font-rodin text-[0.65rem] uppercase italic tracking-[0.15em] text-p3rpink">
            {np.isPlaying && <EqBars />}
            {np.isPlaying ? "I'm listening to" : "Last listened to"}
          </span>
          <span className="block truncate font-rodin text-base italic text-white group-hover:text-bg1 group-focus-visible:text-bg1">
            {np.title}
          </span>
          <span className="block truncate text-sm text-p3r2 group-hover:text-bg1/70 group-focus-visible:text-bg1/70">
            {np.artist}
          </span>
        </a>
      </div>

      {open && sample && (
        <iframe
          key={sample.trackId}
          title={`Spotify player: ${sample.title}`}
          src={`https://open.spotify.com/embed/track/${sample.trackId}?theme=0`}
          className="p3-fade mt-3 h-20 w-full rounded-xl border-0 shadow-[4px_4px_0_#fd77d9]"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        />
      )}
    </div>
  );
}

export default NowPlaying;
