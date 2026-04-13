'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Tv, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { countryCodeToFlag } from '@/lib/constants';
import styles from './schedule.module.css';

export default function SchedulePage() {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [search, setSearch] = useState('');
  const scrollContainerRef = useRef(null);

  // Generate 24 hours of time slots
  const timeSlots = [];
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 48; i++) {
    const time = new Date(startOfDay.getTime() + i * 30 * 60000);
    timeSlots.push({
      time,
      label: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/channels?limit=50');
        const data = await res.json();
        
        // Load EPG for each channel
        const channelsWithEpg = await Promise.all(
          (data.channels || []).map(async (ch) => {
            const epgRes = await fetch(`/api/epg?channelId=${encodeURIComponent(ch.id)}`);
            const epgData = await epgRes.json();
            return { ...ch, programs: epgData.programs || [] };
          })
        );
        
        setChannels(channelsWithEpg);
      } catch (e) {
        console.error('Failed to load schedule:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredChannels = channels.filter(ch => 
    ch.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app-content">
      <div className={styles.header}>
        <div>
          <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
            <Calendar size={24} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '8px', color: 'var(--accent-primary)' }} />
            TV Guide / Schedule
          </h1>
          <p className="section-subtitle">Browse what&apos;s playing across all channels</p>
        </div>
        
        <div className={styles.controls}>
          <div className={styles.searchBox}>
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Filter channels..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button 
            className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('grid')}
          >
            Grid
          </button>
          <button 
            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('list')}
          >
            List
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <Clock size={48} className={styles.spin} />
          <h3>Loading Schedule...</h3>
          <p>Retrieving program data for 50+ channels</p>
        </div>
      ) : filteredChannels.length > 0 ? (
        <div className={styles.scheduleWrapper}>
          {/* Time Header */}
          <div className={styles.timeHeader}>
            <div className={styles.channelHeaderCol}>Channels</div>
            <div className={styles.timeSlots} ref={scrollContainerRef}>
              {timeSlots.map((slot, i) => (
                <div key={i} className={styles.timeSlot}>
                  {slot.label}
                </div>
              ))}
            </div>
          </div>

          {/* Schedule Grid */}
          <div className={styles.gridBody}>
            {filteredChannels.map((ch) => (
              <div key={ch.id} className={styles.channelRow}>
                <Link href={`/watch/${encodeURIComponent(ch.id)}`} className={styles.channelCol}>
                  {ch.logo ? (
                    <img src={ch.logo} alt="" className={styles.miniLogo} />
                  ) : (
                    <div className={styles.logoPlaceholder}><Tv size={14} /></div>
                  )}
                  <span className={styles.chName}>{ch.name}</span>
                </Link>
                <div className={styles.programRow}>
                  {ch.programs.map((prog, i) => (
                    <div 
                      key={i} 
                      className={`${styles.programCell} ${prog.isLive ? styles.isLive : ''}`}
                      style={{ width: `${prog.duration * 4}px` }} // 1 min = 4px
                    >
                      <span className={styles.progTitle}>{prog.title}</span>
                      {prog.isLive && (
                        <div className={styles.liveProgress}>
                          <div className={styles.progressBar} style={{ width: `${prog.progress}%` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <Calendar size={48} />
          <h3>No channels match your filter</h3>
          <p>Try clearing your search query</p>
        </div>
      )}
    </div>
  );
}
