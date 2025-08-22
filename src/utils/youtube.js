export const youtubeSearchUrl = (title, artist) => {
  const q = encodeURIComponent(`${title} ${artist} official music video`);
  return `https://www.youtube.com/results?search_query=${q}`;
};
