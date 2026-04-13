/* ── GET /api/channels ─────────────────────────────────── 
 * Returns paginated, filtered channel data with stream URLs.
 * Query params: country, category, search, page, limit
 * ──────────────────────────────────────────────────────── */

import { NextResponse } from 'next/server';
import { getChannelsWithStreams, getCountriesWithCounts, getCategoriesWithCounts } from '@/lib/iptv-service';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const country = searchParams.get('country') || '';
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '60', 10), 200);
    const meta = searchParams.get('meta'); // 'countries' or 'categories'

    // Return metadata
    if (meta === 'countries') {
      const countries = await getCountriesWithCounts();
      return NextResponse.json({ countries });
    }
    if (meta === 'categories') {
      const categories = await getCategoriesWithCounts();
      return NextResponse.json({ categories });
    }

    // Return channels
    const result = await getChannelsWithStreams({
      country,
      category,
      search,
      page,
      limit,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Channels API error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch channels', message: err.message },
      { status: 500 }
    );
  }
}
