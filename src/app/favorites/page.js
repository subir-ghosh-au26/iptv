'use client';

import { useFavorites } from '@/context/FavoritesContext';
import { useState, useEffect } from 'react';
import ChannelCard from '@/components/ChannelCard';
import { ChannelGridSkeleton } from '@/components/LoadingSkeleton';
import Link from 'next/link';
import { Star, Heart, Trash2, Globe } from 'lucide-react';
import styles from './favorites.module.css';

export default function FavoritesPage() {
  const { favorites, loaded } = useFavorites();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loaded) return;
    if (favorites.length === 0) {
      setChannels([]);
      setLoading(false);
      return;
    }

    async function loadFavChannels() {
      try {
        // We need to load full channel data for each favorite
        const results = [];
        // Load all at once from the API with search
        for (const fav of favorites) {
          const res = await fetch(`/api/channels?search=${encodeURIComponent(fav.name)}&limit=1`);
          const data = await res.json();
          if (data.channels?.[0]) {
            results.push(data.channels[0]);
          }
        }
        setChannels(results);
      } catch (e) {
        console.error('Failed to load favorites:', e);
      } finally {
        setLoading(false);
      }
    }

    loadFavChannels();
  }, [favorites, loaded]);

  return (
    <div className="app-content">
      <div className={styles.header}>
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            <Star size={24} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px', color: '#f59e0b' }} />
            Favorites
          </h1>
          <p className="section-subtitle">
            {favorites.length > 0
              ? `${favorites.length} saved channel${favorites.length !== 1 ? 's' : ''}`
              : 'No favorites yet'}
          </p>
        </div>
      </div>

      {!loaded || loading ? (
        <ChannelGridSkeleton count={8} />
      ) : channels.length > 0 ? (
        <div className="grid-channels">
          {channels.map((ch, i) => (
            <div key={ch.id} style={{ '--i': i }}>
              <ChannelCard channel={ch} />
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Heart size={56} />
          <h3>No favorites yet</h3>
          <p>Start watching and tap the ⭐ button on any channel to save it here</p>
          <Link href="/browse" className="btn btn-primary" style={{ marginTop: '16px' }}>
            <Globe size={16} /> Browse Channels
          </Link>
        </div>
      )}
    </div>
  );
}
