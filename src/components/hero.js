import React, { useEffect, useState } from "react";
import Card from "./cards";
import TrackList from "./tracklist";
import { useSpotifyAuth } from "../contexts/authent";
import { useData } from "../contexts/data";

const MARKET = process.env.REACT_APP_MARKET || "US";

export default function Hero() {
  const { token } = useSpotifyAuth();
  const { setAndPlay, createPlaylist, playlists, addToPlaylist } = useData();

  const [genreSeeds, setGenreSeeds] = useState([]);
  const [artists, setArtists] = useState([]);
  const [tracks, setTracks] = useState([]);

  // Genres
  useEffect(() => {
    if (!token) return;
    fetch("https://api.spotify.com/v1/recommendations/available-genre-seeds", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(j => setGenreSeeds((j.genres || []).slice(0, 12)))
      .catch(console.error);
  }, [token]);

  // "Popular" artists heuristic: use new releases and collect artist faces
  useEffect(() => {
    if (!token) return;
    fetch(`https://api.spotify.com/v1/browse/new-releases?country=${MARKET}&limit=20`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(async j => {
        const albumArtists = [];
        j.albums?.items?.forEach(alb => {
          alb.artists?.forEach(a => albumArtists.push(a));
        });
        // Fetch details to get images
        const unique = Object.values(albumArtists.reduce((acc, a) => (acc[a.id] = a, acc), {}));
        const top = unique.slice(0, 12);
        const full = await Promise.all(top.map(a =>
          fetch(`https://api.spotify.com/v1/artists/${a.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).then(r => r.json())
        ));
        setArtists(full.map(a => ({
          id: a.id, name: a.name, image: a.images?.[1]?.url || a.images?.[0]?.url
        })));
      })
      .catch(console.error);
  }, [token]);

  const pickGenre = async (g) => {
    if (!token) return;
    const url = `https://api.spotify.com/v1/recommendations?market=${MARKET}&seed_genres=${encodeURIComponent(g)}&limit=20`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }});
    const j = await res.json();
    const tr = (j.tracks || []).map(mapTrack);
    setTracks(tr);
    if (tr[0]) setAndPlay(tr[0], tr);
  };

  const pickArtist = async (id) => {
    if (!token) return;
    const url = `https://api.spotify.com/v1/artists/${id}/top-tracks?market=${MARKET}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }});
    const j = await res.json();
    const tr = (j.tracks || []).map(mapTrack);
    setTracks(tr);
    if (tr[0]) setAndPlay(tr[0], tr);
  };

  const mapTrack = (t) => ({
    id: t.id,
    name: t.name,
    artist: t.artists?.map(a => a.name).join(", "),
    image: t.album?.images?.[1]?.url || t.album?.images?.[0]?.url,
    preview_url: t.preview_url // may be null
  });

  const createLocalPlaylist = () => {
    const name = prompt("Playlist name?");
    if (name) createPlaylist(name);
  };

  const addFirstToPlaylist = (playlistId) => {
    if (!tracks[0]) return;
    addToPlaylist(playlistId, tracks[0]);
    alert(`Added "${tracks[0].name}" to playlist.`);
  };

  return (
    <div className="hero">
      <section>
        <div className="section-head">
          <h2>Genres</h2>
        </div>
        <div className="grid">
          {genreSeeds.map(g => (
            <Card key={g} title={g} onClick={() => pickGenre(g)} />
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Artists</h2>
        </div>
        <div className="grid">
          {artists.map(a => (
            <Card key={a.id} title={a.name} image={a.image} onClick={() => pickArtist(a.id)} />
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Your Playlists</h2>
          <button className="btn" onClick={createLocalPlaylist}>Create playlist</button>
        </div>
        {Object.values(playlists).length === 0 && <p className="muted">No playlists yet. Create one!</p>}
        <div className="grid">
          {Object.values(playlists).map(pl => (
            <Card key={pl.id} title={pl.name}
              subtitle={`${pl.tracks.length} track(s)`}
              onClick={() => addFirstToPlaylist(pl.id)} />
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>Tracks</h2>
        </div>
        <TrackList tracks={tracks} onPlay={(t, list) => setAndPlay(t, list)} />
      </section>
    </div>
  );
}
