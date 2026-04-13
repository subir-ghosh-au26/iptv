/* ── GET /api/youtube-live ─────────────────────────────── 
 * Returns YouTube live streams.
 * Query params: query, category, maxResults
 * ──────────────────────────────────────────────────────── */

import { NextResponse } from 'next/server';
import { searchYouTubeLive, isYouTubeConfigured } from '@/lib/youtube-service';

export async function GET(request) {
  try {
    if (!isYouTubeConfigured()) {
      return NextResponse.json({
        items: [],
        configured: false,
        message: 'YouTube API key not configured. Set YOUTUBE_API_KEY in .env.local',
      });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query') || 'live news';
    const category = searchParams.get('category') || '';
    const maxResults = parseInt(searchParams.get('maxResults') || '12', 10);

    const result = await searchYouTubeLive({ query, category, maxResults });

    return NextResponse.json({
      ...result,
      configured: true,
    });
  } catch (err) {
    console.error('YouTube API error:', err);
    return NextResponse.json(
      { items: [], error: err.message, configured: true },
      { status: 500 }
    );
  }
}
