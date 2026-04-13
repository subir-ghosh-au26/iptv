'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ChannelCard from '@/components/ChannelCard';
import { ChannelGridSkeleton } from '@/components/LoadingSkeleton';
import { Search as SearchIcon, X, Clock, TrendingUp } from 'lucide-react';
import styles from './search.module.css';

const HISTORY_KEY = 'globaltv_search_history';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const inputRef = useRef(null);

  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [history, setHistory] = useState([]);
  const [hasSearched, setHasSearched] = useState(!!initialQuery);

  // Load search history
  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      setHistory(h);
    } catch { setHistory([]); }
  }, []);

  // Auto-focus
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Search when query changes from URL
  useEffect(() => {
    if (initialQuery) {
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const performSearch = async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/channels?search=${encodeURIComponent(q)}&limit=60`);
      const data = await res.json();
      setResults(data.channels || []);
      setTotal(data.total || 0);

      // Save to history
      const newHistory = [q, ...history.filter((h) => h !== q)].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    } catch (e) {
      console.error('Search failed:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`, { scroll: false });
      performSearch(query);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  return (
    <div className="app-content">
      <div className={styles.searchHeader}>
        <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
          <SearchIcon size={24} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px', color: 'var(--accent-primary)' }} />
          Search Channels
        </h1>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSubmit} className={styles.searchForm}>
        <div className={styles.searchInputWrapper}>
          <SearchIcon size={20} className={styles.searchInputIcon} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search channels, countries, categories..."
            className={styles.searchInput}
            id="search-input"
          />
          {query && (
            <button
              type="button"
              className={styles.clearBtn}
              onClick={() => { setQuery(''); setResults([]); setHasSearched(false); inputRef.current?.focus(); }}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <button type="submit" className="btn btn-primary" id="search-submit">
          Search
        </button>
      </form>

      {/* No search yet — show history and suggestions */}
      {!hasSearched && (
        <>
          {history.length > 0 && (
            <div className={styles.historySection}>
              <div className={styles.historyHeader}>
                <span><Clock size={16} /> Recent Searches</span>
                <button onClick={clearHistory} className={styles.clearHistoryBtn}>Clear</button>
              </div>
              <div className={styles.historyList}>
                {history.map((h, i) => (
                  <button
                    key={i}
                    className={styles.historyItem}
                    onClick={() => { setQuery(h); router.push(`/search?q=${encodeURIComponent(h)}`); }}
                  >
                    <Clock size={14} /> {h}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={styles.suggestions}>
            <h3 className={styles.suggestTitle}>
              <TrendingUp size={16} /> Popular Searches
            </h3>
            <div className={styles.suggestList}>
              {['News', 'Sports', 'BBC', 'CNN', 'Music', 'Al Jazeera', 'France 24', 'DW', 'Cartoon', 'India', 'UK', 'USA'].map((s) => (
                <button
                  key={s}
                  className={styles.suggestItem}
                  onClick={() => { setQuery(s); router.push(`/search?q=${encodeURIComponent(s)}`); }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Results */}
      {hasSearched && (
        <>
          {loading ? (
            <ChannelGridSkeleton count={12} />
          ) : results.length > 0 ? (
            <>
              <p className={styles.resultCount}>
                Found <strong>{total}</strong> channels for &ldquo;{searchParams.get('q')}&rdquo;
              </p>
              <div className="grid-channels">
                {results.map((ch, i) => (
                  <div key={ch.id} style={{ '--i': i % 24 }}>
                    <ChannelCard channel={ch} />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <SearchIcon size={48} />
              <h3>No channels found</h3>
              <p>Try a different search term or browse by country</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="app-content"><ChannelGridSkeleton /></div>}>
      <SearchContent />
    </Suspense>
  );
}
