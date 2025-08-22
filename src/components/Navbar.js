import React from "react";
import { useTheme } from "../contexts/theme";
import { useSpotifyAuth } from "../contexts/authent";
import { Link, useNavigate } from "react-router-dom";
import { FiSun, FiMoon, FiMic } from "react-icons/fi";

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { profile, login, logout, token } = useSpotifyAuth();
  const nav = useNavigate();

  return (
    <header className="nav">
      <div className="nav-left" onClick={() => nav("/")}>
        <span className="logo">MUSEEK</span>
      </div>
      <div className="nav-right">
        <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === "dark" ? <FiSun/> : <FiMoon/>}
        </button>

        <Link to="/shazam" className="shazam-btn" title="Shazam">
          <FiMic/> <span>Shazam</span>
        </Link>

        {token ? (
          <button className="login-btn" onClick={logout}>
            Logout {profile?.display_name ? `(${profile.display_name})` : ""}
          </button>
        ) : (
          <button className="login-btn" onClick={login}>Login with Spotify</button>
        )}
      </div>
    </header>
  );
}
