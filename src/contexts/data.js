import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

const DataContext = createContext();
export const useData = () => useContext(DataContext);

// simple per-browser persistence
const KEY = "museek_data_v1";

export default function DataProvider({ children }) {
  const [playlists, setPlaylists] = useState({});
  const [queue, setQueue] = useState([]);        // tracks to play
  const [current, setCurrent] = useState(null);  // current track object
  const audioRef = useRef(new Audio());
  const [playing, setPlaying] = useState(false);
  const [lyrics, setLyrics] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const { playlists = {} } = JSON.parse(raw);
      setPlaylists(playlists);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ playlists }));
  }, [playlists]);

  const createPlaylist = (name) => {
    const id = crypto.randomUUID();
    setPlaylists(p => ({ ...p, [id]: { id, name, tracks: [] } }));
  };

  const addToPlaylist = (id, track) => {
    setPlaylists(p => {
      const pl = p[id]; if (!pl) return p;
      if (pl.tracks.some(t => t.id === track.id)) return p;
      return { ...p, [id]: { ...pl, tracks: [track, ...pl.tracks] } };
    });
  };

  const setAndPlay = (track, newQueue = []) => {
    if (newQueue.length) setQueue(newQueue);
    setCurrent(track);
    const a = audioRef.current;
    a.src = track.preview_url || "";
    a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  };

  const togglePlay = () => {
    const a = audioRef.current;
    if (!current) return;
    if (a.paused) { a.play(); setPlaying(true); } else { a.pause(); setPlaying(false); }
  };

  const next = () => {
    if (!current || queue.length === 0) return;
    const idx = queue.findIndex(t => t.id === current.id);
    const nxt = queue[idx + 1];
    if (nxt) setAndPlay(nxt);
  };

  const prev = () => {
    if (!current || queue.length === 0) return;
    const idx = queue.findIndex(t => t.id === current.id);
    const prv = queue[idx - 1];
    if (prv) setAndPlay(prv);
  };

  const fetchLyrics = async (title, artist) => {
    setLyrics("Loading...");
    try {
      const url = `https://lrclib.net/api/search?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`;
      const res = await fetch(url);
      const js = await res.json();
      const first = js?.[0];
      setLyrics(first?.plainLyrics || "No lyrics found.");
    } catch {
      setLyrics("No lyrics found.");
    }
  };

  const value = useMemo(() => ({
    playlists, createPlaylist, addToPlaylist,
    queue, current, setAndPlay, playing, togglePlay, next, prev,
    lyrics, fetchLyrics
  }), [playlists, queue, current, playing, lyrics]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
