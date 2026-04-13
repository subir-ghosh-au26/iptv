/* ── EPG Service ───────────────────────────────────────── 
 * Fetches Electronic Program Guide (XMLTV) data from iptv-org.
 * Since the full EPG is very large, we load it on-demand per channel.
 * ──────────────────────────────────────────────────────── */

import { IPTV_API } from './constants';

let guidesCache = null;

/* ── Get available EPG guide sources ───────────────────── */
export async function getGuides() {
  if (guidesCache) return guidesCache;

  try {
    const res = await fetch(IPTV_API.guides, { next: { revalidate: 86400 } }); // 24h
    if (!res.ok) return [];
    guidesCache = await res.json();
    return guidesCache;
  } catch (err) {
    console.error('EPG guides fetch error:', err);
    return [];
  }
}

/* ── Find guide URL for a channel ──────────────────────── */
export async function findGuideForChannel(channelId) {
  const guides = await getGuides();
  const guide = guides.find((g) => g.channel === channelId);
  return guide || null;
}

/* ── Generate mock EPG data for preview ────────────────── 
 * Real EPG integration would parse XMLTV files, but for MVP
 * we generate realistic preview data based on channel category.
 */
export function generateMockEPG(channel) {
  const now = new Date();
  const categories = channel.categories || ['general'];
  const mainCat = categories[0];

  const programTemplates = {
    news: [
      'Breaking News', 'World Report', 'Business Update', 'Political Roundup',
      'Evening News', 'Headlines', 'Special Report', 'Interview Hour',
      'Weather Update', 'Sports Bulletin', 'Tech News', 'Health Report',
    ],
    sports: [
      'Live Match', 'Sports Center', 'Game Highlights', 'Pre-Game Show',
      'Post-Game Analysis', 'Sports Talk', 'Weekly Roundup', 'Transfer News',
      'Champions League', 'Premier League', 'Cricket Live', 'Tennis Open',
    ],
    music: [
      'Top 40 Countdown', 'Classic Hits', 'Music Videos', 'Artist Spotlight',
      'Live Concert', 'New Releases', 'Genre Mix', 'Unplugged Session',
      'DJ Set', 'Festival Highlights', 'Album Review', 'Music History',
    ],
    entertainment: [
      'Morning Show', 'Talk Show', 'Reality TV', 'Comedy Hour',
      'Game Show', 'Celebrity News', 'Movie Review', 'Talent Show',
      'Variety Show', 'Late Night', 'Award Show Recap', 'Pop Culture',
    ],
    movies: [
      'Action Blockbuster', 'Classic Cinema', 'Comedy Film', 'Drama Special',
      'Thriller Night', 'Sci-Fi Feature', 'Romance Movie', 'Documentary Film',
    ],
    kids: [
      'Cartoon Time', 'Educational Show', 'Adventure Series', 'Animated Movie',
      'Science Fun', 'Story Time', 'Music & Dance', 'Nature Explorer',
    ],
    documentary: [
      'Nature Documentary', 'History Special', 'Science Explained', 'Travel Journal',
      'True Crime', 'Space Exploration', 'Wildlife', 'Ancient Civilizations',
    ],
    general: [
      'Morning Show', 'News Update', 'Lifestyle', 'Entertainment Hour',
      'Talk Show', 'Documentary', 'Movie', 'Sports Recap',
    ],
  };

  const templates = programTemplates[mainCat] || programTemplates.general;
  const programs = [];
  let currentTime = new Date(now);
  currentTime.setHours(currentTime.getHours() - 2);
  currentTime.setMinutes(0, 0, 0);

  for (let i = 0; i < 12; i++) {
    const duration = [30, 60, 90, 45, 120][Math.floor(Math.random() * 5)];
    const start = new Date(currentTime);
    const end = new Date(currentTime.getTime() + duration * 60000);

    programs.push({
      title: templates[i % templates.length],
      start: start.toISOString(),
      end: end.toISOString(),
      duration,
      isLive: now >= start && now < end,
      progress: now >= start && now < end
        ? ((now - start) / (end - start)) * 100
        : now >= end ? 100 : 0,
    });

    currentTime = end;
  }

  return programs;
}
