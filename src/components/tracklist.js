import React from "react";
import { youtubeSearchUrl } from "../utils/youtube";

export default function TrackList({ tracks = [], onPlay }) {
  return (
    <div className="tracklist">
      {tracks.map(t => (
        <div className="trackrow" key={t.id}>
          <img src={t.image} alt="" className="trackimg"/>
          <div className="trackinfo">
            <div className="tracktitle">{t.name}</div>
            <div className="trackartist">{t.artist}</div>
          </div>
          <div className="trackactions">
            {t.preview_url && (
              <button className="btn" onClick={() => onPlay(t, tracks)}>Play</button>
            )}
            <a className="btn outline"
               href={youtubeSearchUrl(t.name, t.artist)}
               target="_blank" rel="noreferrer">YouTube</a>
          </div>
        </div>
      ))}
    </div>
  );
}
