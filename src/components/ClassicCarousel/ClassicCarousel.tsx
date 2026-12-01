import { useState, useEffect, useRef, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight, FiPlay, FiVolume2, FiVolumeX, FiMaximize2 } from 'react-icons/fi';
import { Project } from '../../data/projects';
import styles from './ClassicCarousel.module.css';

interface ClassicCarouselProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const CYCLE_TIME_SECONDS = 10;
const ITEM_WIDTH = 280; // Card width in px
const ITEM_GAP = 20;    // Gap between cards in px
const STEP = ITEM_WIDTH + ITEM_GAP; // 300px per item
const SPEED_PX_PER_SEC = 35; // Leisurely gliding speed across the screen

export default function ClassicCarousel({ projects, onSelectProject }: ClassicCarouselProps) {
  // Use first 10 projects and duplicate for seamless infinite loop
  const baseItems = useMemo(() => projects.slice(0, 10), [projects]);
  const total = baseItems.length;
  // Duplicate array 3 times for wide infinite gliding track
  const loopItems = useMemo(() => [...baseItems, ...baseItems, ...baseItems], [baseItems]);
  const totalLoopWidth = total * STEP;

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isInside, setIsInside] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [trackOffset, setTrackOffset] = useState(0);

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const offsetRef = useRef(0);
  const animFrameRef = useRef<number>();

  const focusedProjectIndex = hoveredIdx !== null ? (hoveredIdx % total) : activeIndex;

  // 1. Continuous smooth horizontal motion across the screen
  useEffect(() => {
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // Only glide if user is not hovering and not dragging
      if (!isHoveredRef.current && !isDraggingRef.current) {
        offsetRef.current = (offsetRef.current + SPEED_PX_PER_SEC * dt) % totalLoopWidth;
        setTrackOffset(offsetRef.current);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [totalLoopWidth]);

  // 2. 10-second automatic cycle timer
  useEffect(() => {
    setProgress(0);
    const startTime = performance.now();
    const duration = CYCLE_TIME_SECONDS * 1000;

    const progressInterval = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);
    }, 50);

    const timer = window.setTimeout(() => {
      setActiveIndex(prev => (prev + 1) % total);
    }, duration);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, [activeIndex, total]);

  // 3. Video playback & sound control
  useEffect(() => {
    videoRefs.current.forEach((vid, i) => {
      if (!vid) return;
      const projectIndex = i % total;
      if (projectIndex === focusedProjectIndex) {
        // Active video plays
        // Sound is audible ONLY when user is hovering/interacting inside the carousel area
        vid.muted = !isInside || isMuted;
        vid.play().catch(() => {
          vid.muted = true;
          vid.play().catch(() => {});
        });
      } else {
        vid.pause();
        vid.muted = true;
      }
    });
  }, [focusedProjectIndex, isInside, isMuted, total]);

  // Drag controls
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    startXRef.current = e.clientX;
    offsetRef.current = (offsetRef.current - dx + totalLoopWidth) % totalLoopWidth;
    setTrackOffset(offsetRef.current);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.touches[0].clientX - startXRef.current;
    startXRef.current = e.touches[0].clientX;
    offsetRef.current = (offsetRef.current - dx + totalLoopWidth) % totalLoopWidth;
    setTrackOffset(offsetRef.current);
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    offsetRef.current = (offsetRef.current - STEP + totalLoopWidth) % totalLoopWidth;
    setTrackOffset(offsetRef.current);
    setActiveIndex(prev => (prev - 1 + total) % total);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    offsetRef.current = (offsetRef.current + STEP) % totalLoopWidth;
    setTrackOffset(offsetRef.current);
    setActiveIndex(prev => (prev + 1) % total);
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(prev => !prev);
  };

  return (
    <div
      className={styles.fullScreenCarousel}
      onMouseEnter={() => {
        isHoveredRef.current = true;
        setIsInside(true);
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        isDraggingRef.current = false;
        setIsInside(false);
        setHoveredIdx(null);
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Floating Header controls: no boxed container, cleanly floating */}
      <div className={styles.floatingControls}>
        <div className={styles.statusPill}>
          <span className={styles.livePulse} />
          <span>
            {baseItems[focusedProjectIndex]?.title} · Auto-cambio en {Math.max(1, Math.ceil((100 - progress) / 10))}s
          </span>
          <div className={styles.miniProgressTrack}>
            <div className={styles.miniProgressFill} style={{ width: `${progress}%` }} />
          </div>
        </div>

        <button
          className={`${styles.audioPill} ${isInside && !isMuted ? styles.audioPillActive : ''}`}
          onClick={toggleSound}
          aria-label="Control de audio"
        >
          {isInside && !isMuted ? (
            <>
              <FiVolume2 size={14} />
              <span>Audio Activo</span>
            </>
          ) : (
            <>
              <FiVolumeX size={14} />
              <span>{isInside ? 'Silenciado' : 'Pasa el cursor para escuchar'}</span>
            </>
          )}
        </button>
      </div>

      {/* Screen-wide gliding track */}
      <div className={styles.trackViewport}>
        {/* Navigation Arrow Left */}
        <button
          className={`${styles.navBtn} ${styles.prevBtn}`}
          onClick={handlePrev}
          aria-label="Anterior video"
        >
          <FiChevronLeft size={24} />
        </button>

        {/* Moving track */}
        <div
          className={styles.movingTrack}
          style={{ transform: `translate3d(-${trackOffset}px, 0, 0)` }}
        >
          {loopItems.map((project, idx) => {
            const projectIdx = idx % total;
            const isCurrent = projectIdx === focusedProjectIndex;

            return (
              <div
                key={`${project.id}-${idx}`}
                className={`${styles.card} ${isCurrent ? styles.cardActive : styles.cardBlurred}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectProject(project)}
              >
                <div className={styles.mediaWrap}>
                  {project.videoType === 'direct' && isCurrent ? (
                    <video
                      ref={el => { videoRefs.current[idx] = el; }}
                      src={project.videoUrl}
                      poster={project.thumbnail}
                      playsInline
                      loop
                      preload="auto"
                      className={styles.video}
                    />
                  ) : (
                    <img
                      src={project.thumbnail}
                      alt={project.title}
                      className={styles.thumb}
                      loading="lazy"
                    />
                  )}

                  {/* Play icon overlay */}
                  <div className={styles.playOverlay}>
                    <div className={styles.playIcon}>
                      <FiPlay size={18} />
                    </div>
                  </div>

                  {/* Client badge */}
                  {project.client && (
                    <span className={styles.clientTag}>{project.client}</span>
                  )}

                  {/* Expand icon */}
                  <div className={styles.expandIcon}>
                    <FiMaximize2 size={13} />
                  </div>
                </div>

                <div className={styles.cardInfo}>
                  <h4 className={styles.cardTitle}>{project.title}</h4>
                  <div className={styles.cardMeta}>
                    <span>{project.duration} min</span>
                    <span>·</span>
                    <span>{project.editingTime}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Arrow Right */}
        <button
          className={`${styles.navBtn} ${styles.nextBtn}`}
          onClick={handleNext}
          aria-label="Siguiente video"
        >
          <FiChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}
