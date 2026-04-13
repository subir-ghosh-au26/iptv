/* ── YouTube Live Service ──────────────────────────────── 
 * Integrates YouTube Data API v3 to discover live streams.
 * Falls back gracefully if no API key is configured.
 * ──────────────────────────────────────────────────────── */

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || '';
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

let ytCache = {};
let ytCacheTimestamp = {};
const YT_CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

/* ── Search for YouTube Live streams ───────────────────── */
export async function searchYouTubeLive({ query = 'live news', maxResults = 12, category = '' } = {}) {
  if (!YOUTUBE_API_KEY) {
    return { items: [], error: 'YouTube API key not configured' };
  }

  const cacheKey = `${query}_${maxResults}_${category}`;
  const now = Date.now();

  if (ytCache[cacheKey] && now - (ytCacheTimestamp[cacheKey] || 0) < YT_CACHE_DURATION) {
    return ytCache[cacheKey];
  }

  try {
    const searchQuery = category ? `${category} live` : query;
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      eventType: 'live',
      q: searchQuery,
      maxResults: String(maxResults),
      key: YOUTUBE_API_KEY,
      relevanceLanguage: 'en',
      safeSearch: 'moderate',
    });

    const res = await fetch(`${YOUTUBE_API_BASE}/search?${params}`, {
      next: { revalidate: 900 }, // 15 min
    });

    if (!res.ok) {
      const error = await res.json();
      console.error('YouTube API error:', error);
      return { items: [], error: error.error?.message || 'API request failed' };
    }

    const data = await res.json();

    const items = (data.items || []).map((item) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url || '',
      channelTitle: item.snippet.channelTitle,
      channelId: item.snippet.channelId,
      publishedAt: item.snippet.publishedAt,
      type: 'youtube',
    }));

    const result = { items, error: null };
    ytCache[cacheKey] = result;
    ytCacheTimestamp[cacheKey] = now;

    return result;
  } catch (err) {
    console.error('YouTube search error:', err);
    return { items: [], error: err.message };
  }
}

/* ── Get YouTube embed URL ─────────────────────────────── */
export function getYouTubeEmbedUrl(videoId) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
}

/* ── Get YouTube thumbnail ─────────────────────────────── */
export function getYouTubeThumbnail(videoId, quality = 'hqdefault') {
  return `https://img.youtube.com/vi/${videoId}/${quality}.jpg`;
}

/* ── Check if YouTube API is available ─────────────────── */
export function isYouTubeConfigured() {
  return Boolean(YOUTUBE_API_KEY);
}
