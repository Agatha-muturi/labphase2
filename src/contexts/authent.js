import React, { createContext, useContext, useEffect, useState } from "react";
import { buildAuthUrl } from "../utils/spotapi";

const SpotifyAuthContext = createContext();
export const useSpotifyAuth = () => useContext(SpotifyAuthContext);

const TOKEN_KEY = "spotify_token";
const EXPIRY_KEY = "spotify_token_expires";

export default function SpotifyAuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || "");
  const [profile, setProfile] = useState(null);

  const isExpired = () => {
    const exp = Number(localStorage.getItem(EXPIRY_KEY) || 0);
    return !exp || Date.now() > exp;
  };

  const login = async () => {
    const url = await buildAuthUrl();
    window.location.assign(url);
  };

  const logout = () => {
    setToken("");
    setProfile(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EXPIRY_KEY);
  };

  const setSession = (accessToken, expiresInSec) => {
    setToken(accessToken);
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(EXPIRY_KEY, String(Date.now() + expiresInSec * 1000)); // typo? fix
  };

  // Fix typo: store expiry correctly
  const setSessionSafe = (accessToken, expiresInSec) => {
    setToken(accessToken);
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(EXPIRY_KEY, String(Date.now() + expiresInSec * 1000));
  };

  const fetchProfile = async (tok) => {
    try {
      const res = await fetch("https://api.spotify.com/v1/me", {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (!res.ok) throw new Error("profile fetch failed");
      const json = await res.json();
      setProfile(json);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (token && !isExpired()) fetchProfile(token);
  // eslint-disable-next-line
  }, [token]);

  return (
    <SpotifyAuthContext.Provider value={{ token, profile, isExpired, login, logout, setSession: setSessionSafe }}>
      {children}
    </SpotifyAuthContext.Provider>
  );
}
