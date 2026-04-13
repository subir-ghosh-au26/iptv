'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  PictureInPicture2,
  RefreshCw,
  AlertCircle,
  Loader2,
  Settings,
} from 'lucide-react';
import styles from './VideoPlayer.module.css';

export default function VideoPlayer({ url, title = '', poster = '', onError }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);
  const hideTimerRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const [qualities, setQualities] = useState([]);
  const [currentQuality, setCurrentQuality] = useState(-1);
  const [showQuality, setShowQuality] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // ── Initialize HLS ──────────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !url) return;

    setLoading(true);
    setError(null);
    setPlaying(false);

    const initHls = async () => {
      try {
        const Hls = (await import('hls.js')).default;

        if (Hls.isSupported()) {
          const hls = new Hls({
            maxBufferLength: 30,
            maxMaxBufferLength: 60,
            enableWorker: true,
            lowLatencyMode: true,
            startLevel: -1, // auto
          });

          hls.loadSource(url);
          hls.attachMedia(video);

          hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
            setLoading(false);
            setQualities(
              data.levels.map((level, i) => ({
                index: i,
                height: level.height,
                bitrate: level.bitrate,
                label: level.height ? `${level.height}p` : `${Math.round(level.bitrate / 1000)}k`,
              }))
            );
            video.play().then(() => setPlaying(true)).catch(() => {});
          });

          hls.on(Hls.Events.ERROR, (_, data) => {
            if (data.fatal) {
              console.error('HLS fatal error:', data);
              if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                if (retryCount < 3) {
                  setTimeout(() => {
                    hls.startLoad();
                    setRetryCount((c) => c + 1);
                  }, 2000);
                } else {
                  setError('Network error. Stream may be offline.');
                  setLoading(false);
                }
              } else {
                setError('Stream playback error. Try another channel.');
                setLoading(false);
              }
            }
          });

          hlsRef.current = hls;
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          // Safari native HLS
          video.src = url;
          video.addEventListener('loadedmetadata', () => {
            setLoading(false);
            video.play().then(() => setPlaying(true)).catch(() => {});
          });
        } else {
          setError('HLS streaming is not supported in this browser.');
          setLoading(false);
        }
      } catch (err) {
        console.error('Player init error:', err);
        setError('Failed to initialize player.');
        setLoading(false);
      }
    };

    initHls();

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [url, retryCount]);

  // ── Video event handlers ────────────────────────────
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onWaiting = () => setLoading(true);
    const onPlaying = () => { setLoading(false); setPlaying(true); };
    const onPause = () => setPlaying(false);
    const onError = () => {
      setError('Playback error occurred.');
      setLoading(false);
    };

    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onPlaying);
    video.addEventListener('pause', onPause);
    video.addEventListener('error', onError);

    return () => {
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onPlaying);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('error', onError);
    };
  }, []);

  // ── Controls auto-hide ──────────────────────────────
  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 3000);
  }, [playing]);

  // ── Player controls ─────────────────────────────────
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const changeVolume = (val) => {
    const video = videoRef.current;
    if (!video) return;
    const v = parseFloat(val);
    video.volume = v;
    setVolume(v);
    if (v === 0) {
      video.muted = true;
      setMuted(true);
    } else if (muted) {
      video.muted = false;
      setMuted(false);
    }
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    } else {
      await container.requestFullscreen();
      setIsFullscreen(true);
    }
  };

  const togglePiP = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else {
      await video.requestPictureInPicture();
    }
  };

  const setQuality = (index) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = index;
      setCurrentQuality(index);
    }
    setShowQuality(false);
  };

  const retry = () => {
    setRetryCount(0);
    setError(null);
    setLoading(true);
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    // Force re-init by incrementing retry
    setRetryCount((c) => c + 1);
  };

  return (
    <div
      ref={containerRef}
      className={styles.container}
      onMouseMove={resetHideTimer}
      onMouseLeave={() => playing && setShowControls(false)}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        className={styles.video}
        playsInline
        poster={poster || undefined}
      />

      {/* Loading Spinner */}
      {loading && !error && (
        <div className={styles.overlay}>
          <Loader2 size={48} className={styles.spinner} />
          <p className={styles.loadingText}>Loading stream...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className={styles.overlay} onClick={(e) => e.stopPropagation()}>
          <AlertCircle size={48} className={styles.errorIcon} />
          <p className={styles.errorText}>{error}</p>
          <button className="btn btn-primary" onClick={retry}>
            <RefreshCw size={16} /> Retry
          </button>
        </div>
      )}

      {/* Controls */}
      <div
        className={`${styles.controls} ${showControls ? styles.visible : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Title */}
        {title && <div className={styles.titleBar}>{title}</div>}

        {/* Control buttons */}
        <div className={styles.controlBar}>
          <div className={styles.controlLeft}>
            <button className={styles.controlBtn} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause size={22} /> : <Play size={22} />}
            </button>

            <div className={styles.volumeGroup}>
              <button className={styles.controlBtn} onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => changeVolume(e.target.value)}
                className={styles.volumeSlider}
              />
            </div>

            <div className={styles.liveTag}>
              <span className="live-dot"></span>
              LIVE
            </div>
          </div>

          <div className={styles.controlRight}>
            {/* Quality selector */}
            {qualities.length > 1 && (
              <div className={styles.qualityWrapper}>
                <button
                  className={styles.controlBtn}
                  onClick={() => setShowQuality(!showQuality)}
                  aria-label="Quality"
                >
                  <Settings size={18} />
                </button>
                {showQuality && (
                  <div className={styles.qualityMenu}>
                    <button
                      className={`${styles.qualityItem} ${currentQuality === -1 ? styles.qualityActive : ''}`}
                      onClick={() => setQuality(-1)}
                    >
                      Auto
                    </button>
                    {qualities.map((q) => (
                      <button
                        key={q.index}
                        className={`${styles.qualityItem} ${currentQuality === q.index ? styles.qualityActive : ''}`}
                        onClick={() => setQuality(q.index)}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button className={styles.controlBtn} onClick={togglePiP} aria-label="Picture in Picture">
              <PictureInPicture2 size={18} />
            </button>

            <button className={styles.controlBtn} onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
