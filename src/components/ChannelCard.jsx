'use client';

import Link from 'next/link';
import { Star, Radio } from 'lucide-react';
import { useFavorites } from '@/context/FavoritesContext';
import { countryCodeToFlag, getCategoryColor, getCategoryName } from '@/lib/constants';
import styles from './ChannelCard.module.css';

export default function ChannelCard({ channel }) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const fav = isFavorite(channel.id);
  const mainCategory = channel.categories?.[0] || 'general';
  const categoryColor = getCategoryColor(mainCategory);
  const flag = countryCodeToFlag(channel.country);

  return (
    <div className={`${styles.card} glass-card`} id={`channel-${channel.id}`}>
      {/* Favorite Button */}
      <button
        className={`${styles.favBtn} ${fav ? styles.favActive : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(channel);
        }}
        aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Star size={16} fill={fav ? 'currentColor' : 'none'} />
      </button>

      {/* Channel Link */}
      <Link href={`/watch/${encodeURIComponent(channel.id)}`} className={styles.link}>
        {/* Thumbnail / Logo area */}
        <div className={styles.thumbnail} style={{ '--cat-color': categoryColor }}>
          {channel.logo ? (
            <img
              src={channel.logo}
              alt={channel.name}
              className={styles.logo}
              loading="lazy"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className={styles.logoFallback}
            style={{ display: channel.logo ? 'none' : 'flex' }}
          >
            <Radio size={28} />
          </div>

          {/* Live indicator */}
          <div className={styles.liveIndicator}>
            <span className="live-dot"></span>
            <span>LIVE</span>
          </div>
        </div>

        {/* Info */}
        <div className={styles.info}>
          <h3 className={styles.name}>{channel.name}</h3>
          <div className={styles.meta}>
            <span className={styles.country}>
              {flag} {channel.country}
            </span>
            <span
              className={styles.category}
              style={{ '--cat-color': categoryColor }}
            >
              {getCategoryName(mainCategory)}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
