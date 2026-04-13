'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import ChannelCard from '@/components/ChannelCard';
import { ChannelGridSkeleton } from '@/components/LoadingSkeleton';
import { useFavorites } from '@/context/FavoritesContext';
import { countryCodeToFlag, getCategoryName, getCategoryColor } from '@/lib/constants';
import {
  Star, ExternalLink, ArrowLeft, ChevronRight, Radio, Clock,
} from 'lucide-react';
import styles from './watch.module.css';

const VideoPlayer = dynamic(() => import('@/components/VideoPlayer'), {
  ssr: false,
  loading: () => (
    <div style={{ width: '100%', aspectRatio: '16/9', background: '#000', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
      Loading player...
    </div>
  ),
});

export default function WatchPage({ params }) {
  const { channelId } = use(params);
  const decodedId = decodeURIComponent(channelId);
  const router = useRouter();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [channel, setChannel] = useState(null);
  const [related, setRelated] = useState([]);
  const [epg, setEpg] = useState([]);
  const [loading, setLoading] = useState(true);
  const [streamUrl, setStreamUrl] = useState('');
  const [streamIndex, setStreamIndex] = useState(0);

  // Load channel data
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/channels?search=${encodeURIComponent(decodedId)}&limit=1`);
        const data = await res.json();
        const ch = data.channels?.[0];

        if (ch) {
          setChannel(ch);
          if (ch.streams?.length > 0) {
            setStreamUrl(ch.streams[0].url);
          }

          // Load related channels (same country)
          const relRes = await fetch(`/api/channels?country=${ch.country}&limit=12`);
          const relData = await relRes.json();
          setRelated((relData.channels || []).filter((r) => r.id !== ch.id).slice(0, 8));

          // Load EPG
          const epgRes = await fetch(`/api/epg?channelId=${encodeURIComponent(ch.id)}`);
          const epgData = await epgRes.json();
          setEpg(epgData.programs || []);
        }
      } catch (e) {
        console.error('Failed to load channel:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [decodedId]);

  // Try next stream
  const tryNextStream = () => {
    if (channel?.streams && streamIndex + 1 < channel.streams.length) {
      const next = streamIndex + 1;
      setStreamIndex(next);
      setStreamUrl(channel.streams[next].url);
    }
  };

  if (loading) {
    return (
      <div className="app-content">
        <div style={{ width: '100%', aspectRatio: '16/9', borderRadius: 'var(--radius-lg)' }} className="skeleton" />
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="app-content">
        <div className="empty-state">
          <Radio size={48} />
          <h3>Channel not found</h3>
          <p>The channel you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Link href="/browse" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Browse Channels
          </Link>
        </div>
      </div>
    );
  }

  const fav = isFavorite(channel.id);
  const mainCategory = channel.categories?.[0] || 'general';
  const currentProgram = epg.find((p) => p.isLive);
  const upNext = epg.filter((p) => !p.isLive && p.progress === 0).slice(0, 3);

  return (
    <div className="app-content">
      {/* Back nav */}
      <button className={`${styles.backBtn} btn btn-ghost`} onClick={() => router.back()}>
        <ArrowLeft size={18} /> Back
      </button>

      {/* Player */}
      <div className={styles.playerContainer}>
        <VideoPlayer
          url={streamUrl}
          title={channel.name}
          poster={channel.logo}
          onError={tryNextStream}
        />
      </div>

      {/* Channel Info Bar */}
      <div className={styles.infoBar}>
        <div className={styles.infoLeft}>
          {channel.logo && (
            <img src={channel.logo} alt="" className={styles.channelLogo} />
          )}
          <div>
            <h1 className={styles.channelName}>{channel.name}</h1>
            <div className={styles.channelMeta}>
              <span>{countryCodeToFlag(channel.country)} {channel.country}</span>
              <span
                className={styles.catBadge}
                style={{ '--cat-color': getCategoryColor(mainCategory) }}
              >
                {getCategoryName(mainCategory)}
              </span>
              {channel.network && <span className={styles.network}>{channel.network}</span>}
            </div>
          </div>
        </div>
        <div className={styles.infoRight}>
          <button
            className={`btn ${fav ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => toggleFavorite(channel)}
          >
            <Star size={16} fill={fav ? 'currentColor' : 'none'} />
            {fav ? 'Favorited' : 'Favorite'}
          </button>
          {channel.website && (
            <a href={channel.website} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <ExternalLink size={16} /> Website
            </a>
          )}
        </div>
      </div>

      {/* Multiple streams selector */}
      {channel.streams?.length > 1 && (
        <div className={styles.streamSelector}>
          <span className={styles.streamLabel}>Streams:</span>
          {channel.streams.map((s, i) => (
            <button
              key={i}
              className={`${styles.streamBtn} ${i === streamIndex ? styles.streamActive : ''}`}
              onClick={() => { setStreamIndex(i); setStreamUrl(s.url); }}
            >
              Stream {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* EPG Widget */}
      {currentProgram && (
        <div className={styles.epgCard}>
          <h3 className={styles.epgTitle}>
            <Clock size={16} /> Now Playing
          </h3>
          <div className={styles.epgProgram}>
            <span className={styles.epgName}>{currentProgram.title}</span>
            <div className={styles.epgProgress}>
              <div className={styles.epgProgressBar} style={{ width: `${currentProgram.progress}%` }} />
            </div>
          </div>
          {upNext.length > 0 && (
            <div className={styles.epgUpNext}>
              <span className={styles.epgUpNextLabel}>Up Next:</span>
              {upNext.map((p, i) => (
                <span key={i} className={styles.epgUpNextItem}>{p.title}</span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Related Channels */}
      {related.length > 0 && (
        <section className={styles.relatedSection}>
          <div className="section-header">
            <h2 className="section-title">More from {countryCodeToFlag(channel.country)} {channel.country}</h2>
            <Link href={`/browse?country=${channel.country}`} className="btn btn-ghost">
              See all <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid-channels">
            {related.map((ch, i) => (
              <div key={ch.id} style={{ '--i': i }}>
                <ChannelCard channel={ch} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
