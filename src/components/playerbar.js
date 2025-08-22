import React, { useState } from "react";
import { useData } from "../contexts/data";
import { youtubeSearchUrl } from "../utils/youtube";

export default function PlayerBar() {
  const { current, playing, togglePlay, next, prev, fetchLyrics, lyrics } = useData();
  const [showLyrics, setShowLyrics] = useState(false);

  if (!current) return null;

  const openLyrics = () => {
    setShowLyrics(s => !s);
    if (!lyrics || lyrics === "Loading...") fetchLyrics(current.name, current.artist);
  };

  return (
    <div className="playerbar">
      <div className="now">
        <img src={current.image} alt="" />
        <div>
          <div className="t">{current.name}</div>
          <div className="a">{current.artist}</div>
        </div>
      </div>

      <div className="controls">
        <button onClick={prev}>⏮️</button>
        <button onClick={togglePlay}>{playing ? "⏸️" : "▶️"}</button>
        <button onClick={next}>⏭️</button>
      </div>

      <div className="right">
        <a className="btn outline" href={youtubeSearchUrl(current.name, current.artist)} target="_blank" rel="noreferrer">
          Watch on YouTube
        </a>
        <button className="btn" onClick={openLyrics}>Lyrics</button>
      </div>

      {showLyrics && (
        <div className="lyrics">
          <pre>{lyrics || "Loading..."}</pre>
        </div>
      )}
    </div>
  );
}
