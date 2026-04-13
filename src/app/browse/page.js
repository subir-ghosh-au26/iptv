'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ChannelCard from '@/components/ChannelCard';
import CategoryFilter from '@/components/CategoryFilter';
import { ChannelGridSkeleton } from '@/components/LoadingSkeleton';
import { FEATURED_COUNTRIES, countryCodeToFlag } from '@/lib/constants';
import { Globe, ChevronDown, Loader2, Filter, X } from 'lucide-react';
import styles from './browse.module.css';

function BrowseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCountry = searchParams.get('country') || '';
  const initialCategory = searchParams.get('category') || '';

  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [country, setCountry] = useState(initialCountry);
  const [category, setCategory] = useState(initialCategory);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [countries, setCountries] = useState([]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  // Load countries list
  useEffect(() => {
    fetch('/api/channels?meta=countries')
      .then((r) => r.json())
      .then((d) => setCountries(d.countries || []))
      .catch(() => {});
  }, []);

  // Load channels
  const loadChannels = useCallback(async (p = 1, append = false) => {
    if (p === 1) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = new URLSearchParams({ page: String(p), limit: '48' });
      if (country) params.set('country', country);
      if (category) params.set('category', category);

      const res = await fetch(`/api/channels?${params}`);
      const data = await res.json();

      if (append) {
        setChannels((prev) => [...prev, ...(data.channels || [])]);
      } else {
        setChannels(data.channels || []);
      }
      setHasMore(data.hasMore || false);
      setTotal(data.total || 0);
      setPage(p);
    } catch (e) {
      console.error('Failed to load:', e);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [country, category]);

  useEffect(() => {
    loadChannels(1);
  }, [loadChannels]);

  // Update URL when filters change
  const updateFilters = (newCountry, newCategory) => {
    const params = new URLSearchParams();
    if (newCountry) params.set('country', newCountry);
    if (newCategory) params.set('category', newCategory);
    router.push(`/browse?${params}`, { scroll: false });
    setCountry(newCountry);
    setCategory(newCategory);
  };

  const selectedCountryData = countries.find((c) => c.code === country);

  return (
    <div className="app-content">
      <div className={styles.header}>
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            <Globe size={24} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px', color: 'var(--accent-primary)' }} />
            Browse Channels
          </h1>
          <p className="section-subtitle">
            {total > 0 ? `${total.toLocaleString()} channels found` : 'Loading...'}
          </p>
        </div>

        {/* Country picker */}
        <div className={styles.filters}>
          <button
            className={`${styles.countryBtn} btn btn-secondary`}
            onClick={() => setShowCountryPicker(!showCountryPicker)}
          >
            {country ? (
              <>
                {countryCodeToFlag(country)} {selectedCountryData?.name || country}
              </>
            ) : (
              <>
                <Globe size={16} /> All Countries
              </>
            )}
            <ChevronDown size={14} />
          </button>

          {/* Active filters */}
          {(country || category) && (
            <button
              className="btn btn-ghost"
              onClick={() => updateFilters('', '')}
              style={{ color: 'var(--live-red)', fontSize: '0.8rem' }}
            >
              <X size={14} /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Country Picker Dropdown */}
      {showCountryPicker && (
        <div className={styles.countryPicker}>
          <button
            className={`${styles.countryOption} ${!country ? styles.countryActive : ''}`}
            onClick={() => { updateFilters('', category); setShowCountryPicker(false); }}
          >
            🌐 All Countries
          </button>
          {countries.map((c) => (
            <button
              key={c.code}
              className={`${styles.countryOption} ${country === c.code ? styles.countryActive : ''}`}
              onClick={() => { updateFilters(c.code, category); setShowCountryPicker(false); }}
            >
              {countryCodeToFlag(c.code)} {c.name}
              <span className={styles.countryCount}>{c.count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Category Filter */}
      <div className={styles.categoryRow}>
        <CategoryFilter
          selected={category}
          onChange={(cat) => updateFilters(country, cat)}
        />
      </div>

      {/* Channel Grid */}
      {loading ? (
        <ChannelGridSkeleton count={24} />
      ) : channels.length > 0 ? (
        <>
          <div className="grid-channels">
            {channels.map((ch, i) => (
              <div key={ch.id} style={{ '--i': i % 24 }}>
                <ChannelCard channel={ch} />
              </div>
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className={styles.loadMore}>
              <button
                className="btn btn-secondary"
                onClick={() => loadChannels(page + 1, true)}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <><Loader2 size={16} className={styles.spin} /> Loading...</>
                ) : (
                  'Load More Channels'
                )}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <Globe size={48} />
          <h3>No channels found</h3>
          <p>Try different filter options or clear your current filters</p>
        </div>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="app-content"><ChannelGridSkeleton count={24} /></div>}>
      <BrowseContent />
    </Suspense>
  );
}
