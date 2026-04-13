/* ── GET /api/epg ──────────────────────────────────────── 
 * Returns EPG (Electronic Program Guide) data for a channel.
 * Query params: channelId
 * ──────────────────────────────────────────────────────── */

import { NextResponse } from 'next/server';
import { getChannelById } from '@/lib/iptv-service';
import { generateMockEPG } from '@/lib/epg-service';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const channelId = searchParams.get('channelId');

    if (!channelId) {
      return NextResponse.json(
        { error: 'channelId parameter is required' },
        { status: 400 }
      );
    }

    const channel = await getChannelById(channelId);
    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Generate mock EPG for MVP (real XMLTV parsing in Phase 2)
    const programs = generateMockEPG(channel);

    return NextResponse.json({
      channelId,
      channelName: channel.name,
      programs,
    });
  } catch (err) {
    console.error('EPG API error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch EPG data', message: err.message },
      { status: 500 }
    );
  }
}
