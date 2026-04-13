'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ChannelCard from '@/components/ChannelCard';
import CategoryFilter from '@/components/CategoryFilter';
import { ChannelGridSkeleton } from '@/components/LoadingSkeleton';
import { FEATURED_COUNTRIES, CATEGORIES, countryCodeToFlag } from '@/lib/constants';
import {
  Globe, TrendingUp, ChevronRight, Tv, Newspaper,
  Trophy, Music, Clapperboard, Zap, Satellite,
} from 'lucide-react';
import styles from './page.module.css';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const params = new URLSearchParams({ limit: '24' });
        if (selectedCategory) params.set('category', selectedCategory);
        const res = await fetch(`/api/channels?${params}`);
        const data = await res.json();
        setFeatured(data.channels || []);
      } catch (e) {
        console.error('Failed to load channels:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [selectedCategory]);

  return (
    <div className="app-content">
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGlow}></div>
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <Satellite size={14} />
            <span>9,000+ Live Channels</span>
          </div>
          <h1 className={styles.heroTitle}>
            <span className="text-gradient">GlobalTV</span>
          </h1>
          <p className={styles.heroTagline}>Live Television From Every Corner of the World</p>
          <p className={styles.heroDesc}>
            Watch <strong>9,000+</strong> free live TV channels from <strong>200+</strong> countries.
            News, Sports, Music, Entertainment — all in one place.
          </p>
          <div className={styles.heroCta}>
            <Link href="/browse" className="btn btn-primary" id="hero-browse-btn">
              <Globe size={18} /> Browse Channels
            </Link>
            <Link href="/search" className="btn btn-secondary" id="hero-search-btn">
              🔍 Search
            </Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}>
              <span className={styles.statNum}>9,000+</span>
              <span className={styles.statLabel}>Channels</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statNum}>200+</span>
              <span className={styles.statLabel}>Countries</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statNum}>24/7</span>
              <span className={styles.statLabel}>Live</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Categories */}
      <section className={styles.quickCats}>
        {[
          { icon: Newspaper, label: 'News', cat: 'news', color: '#3b82f6' },
          { icon: Trophy, label: 'Sports', cat: 'sports', color: '#22c55e' },
          { icon: Music, label: 'Music', cat: 'music', color: '#ec4899' },
          { icon: Clapperboard, label: 'Entertainment', cat: 'entertainment', color: '#f59e0b' },
          { icon: Zap, label: 'Kids', cat: 'kids', color: '#06b6d4' },
          { icon: Globe, label: 'All', cat: '', color: '#6366f1' },
        ].map(({ icon: Icon, label, cat, color }) => (
          <Link
            key={label}
            href={cat ? `/browse?category=${cat}` : '/browse'}
            className={styles.quickCat}
            style={{ '--qc-color': color }}
          >
            <div className={styles.quickCatIcon}>
              <Icon size={24} />
            </div>
            <span>{label}</span>
          </Link>
        ))}
      </section>

      {/* Featured Countries */}
      <section className={styles.section}>
        <div className="section-header">
          <div>
            <h2 className="section-title">🌍 Browse by Country</h2>
            <p className="section-subtitle">Select a country to explore its live channels</p>
          </div>
          <Link href="/browse" className="btn btn-ghost">
            View all <ChevronRight size={16} />
          </Link>
        </div>
        <div className={styles.countryGrid}>
          {FEATURED_COUNTRIES.slice(0, 16).map((c) => (
            <Link
              key={c.code}
              href={`/browse?country=${c.code}`}
              className={styles.countryCard}
            >
              <span className={styles.countryFlag}>{c.flag}</span>
              <span className={styles.countryName}>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Trending Channels */}
      <section className={styles.section}>
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <TrendingUp size={22} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px', color: 'var(--accent-primary)' }} />
              Live Now
            </h2>
            <p className="section-subtitle">Popular channels currently streaming</p>
          </div>
          <Link href="/browse" className="btn btn-ghost">
            See all <ChevronRight size={16} />
          </Link>
        </div>

        <CategoryFilter
          selected={selectedCategory}
          onChange={(cat) => { setSelectedCategory(cat); setLoading(true); }}
        />

        {loading ? (
          <ChannelGridSkeleton count={12} />
        ) : featured.length > 0 ? (
          <div className="grid-channels">
            {featured.map((ch, i) => (
              <div key={ch.id} style={{ '--i': i }}>
                <ChannelCard channel={ch} />
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Tv size={48} />
            <h3>No channels found</h3>
            <p>Try a different category</p>
          </div>
        )}
      </section>
    </div>
  );
}
