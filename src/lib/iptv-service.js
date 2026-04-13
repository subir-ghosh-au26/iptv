/* ── IPTV Service ──────────────────────────────────────── 
 * Fetches channel data and stream URLs from iptv-org API.
 * Results are cached in-memory with time-based revalidation.
 * ──────────────────────────────────────────────────────── */

import { IPTV_API } from './constants';

let channelCache = null;
let streamCache = null;
let countryCache = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours

/* ── Fetch with caching ────────────────────────────────── */
async function fetchJSON(url) {
  const res = await fetch(url, { next: { revalidate: 21600 } }); // 6h
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  return res.json();
}

/* ── Get all channels ──────────────────────────────────── */
export async function getAllChannels() {
  const now = Date.now();
  if (channelCache && now - cacheTimestamp < CACHE_DURATION) {
    return channelCache;
  }

  const channels = await fetchJSON(IPTV_API.channels);
  
  // Filter out NSFW and closed channels
  channelCache = channels.filter(
    (ch) => !ch.is_nsfw && !ch.closed
  );
  cacheTimestamp = now;
  return channelCache;
}

/* ── Get all streams ───────────────────────────────────── */
export async function getAllStreams() {
  if (streamCache) return streamCache;

  const streams = await fetchJSON(IPTV_API.streams);
  
  // Build a lookup map: channel_id → stream_url
  const streamMap = {};
  for (const stream of streams) {
    if (stream.channel && stream.url) {
      if (!streamMap[stream.channel]) {
        streamMap[stream.channel] = [];
      }
      streamMap[stream.channel].push({
        url: stream.url,
        status: stream.status || 'unknown',
        http_referrer: stream.http_referrer || null,
        user_agent: stream.user_agent || null,
      });
    }
  }
  streamCache = streamMap;
  return streamMap;
}

/* ── Get countries metadata ────────────────────────────── */
export async function getCountries() {
  if (countryCache) return countryCache;
  const countries = await fetchJSON(IPTV_API.countries);
  countryCache = countries;
  return countries;
}

/* ── Get channels with streams (merged) ────────────────── */
export async function getChannelsWithStreams({ country, category, search, page = 1, limit = 60 } = {}) {
  const [channels, streamMap] = await Promise.all([
    getAllChannels(),
    getAllStreams(),
  ]);

  // Merge channels with their streams
  let merged = channels
    .filter((ch) => streamMap[ch.id]) // only channels that have streams
    .map((ch) => ({
      id: ch.id,
      name: ch.name,
      alt_names: ch.alt_names || [],
      country: ch.country,
      categories: ch.categories || [],
      network: ch.network,
      website: ch.website,
      logo: ch.logo || null,
      streams: streamMap[ch.id] || [],
    }));

  // Apply filters
  if (country) {
    merged = merged.filter((ch) => ch.country === country.toUpperCase());
  }

  if (category) {
    merged = merged.filter((ch) =>
      ch.categories.some((c) => c.toLowerCase() === category.toLowerCase())
    );
  }

  if (search) {
    const q = search.toLowerCase();
    merged = merged.filter(
      (ch) =>
        ch.id.toLowerCase() === q ||
        ch.name.toLowerCase().includes(q) ||
        ch.alt_names.some((n) => n.toLowerCase().includes(q)) ||
        ch.country.toLowerCase().includes(q) ||
        ch.categories.some((c) => c.toLowerCase().includes(q))
    );
  }

  const total = merged.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const paginated = merged.slice(start, start + limit);

  return {
    channels: paginated,
    total,
    page,
    totalPages,
    hasMore: page < totalPages,
  };
}

/* ── Get a single channel by ID ────────────────────────── */
export async function getChannelById(channelId) {
  const [channels, streamMap] = await Promise.all([
    getAllChannels(),
    getAllStreams(),
  ]);

  const ch = channels.find((c) => c.id === channelId);
  if (!ch) return null;

  return {
    id: ch.id,
    name: ch.name,
    alt_names: ch.alt_names || [],
    country: ch.country,
    categories: ch.categories || [],
    network: ch.network,
    website: ch.website,
    logo: ch.logo || null,
    streams: streamMap[ch.id] || [],
  };
}

/* ── Get available countries with channel count ────────── */
export async function getCountriesWithCounts() {
  const channels = await getAllChannels();
  const streamMap = await getAllStreams();
  const countriesData = await getCountries();

  const countMap = {};
  for (const ch of channels) {
    if (streamMap[ch.id] && ch.country) {
      countMap[ch.country] = (countMap[ch.country] || 0) + 1;
    }
  }

  // Merge with country metadata
  const countryLookup = {};
  for (const c of countriesData) {
    countryLookup[c.code] = c;
  }

  return Object.entries(countMap)
    .map(([code, count]) => ({
      code,
      name: countryLookup[code]?.name || code,
      flag: countryLookup[code]?.flag || '',
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

/* ── Get categories with channel counts ────────────────── */
export async function getCategoriesWithCounts() {
  const channels = await getAllChannels();
  const streamMap = await getAllStreams();

  const catMap = {};
  for (const ch of channels) {
    if (streamMap[ch.id]) {
      for (const cat of ch.categories || []) {
        catMap[cat] = (catMap[cat] || 0) + 1;
      }
    }
  }

  return Object.entries(catMap)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count);
}
