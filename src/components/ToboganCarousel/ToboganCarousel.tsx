import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiChevronLeft,
  FiChevronRight,
  FiPlay,
  FiVolume2,
  FiVolumeX,
  FiMaximize2,
  FiEye,
} from 'react-icons/fi';
import { Project } from '../../data/projects';
import styles from './ToboganCarousel.module.css';

interface ToboganCarouselProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  isModalOpen?: boolean;
}

const CYCLE_TIME_SECONDS = 8;
const DEFAULT_VOLUME = 0.15; // 15% - Volumen suave y cómodo (soluciona el sonido muy duro)

export default function ToboganCarousel({
  projects,
  onSelectProject,
  isModalOpen = false,
}: ToboganCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Use first 10 projects
  const items = useMemo(() => projects.slice(0, 10), [projects]);
  const total = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [progress, setProgress] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const startXRef = useRef(0);
  const isMouseDownRef = useRef(false);
  const prevActiveRef = useRef<number>(0);
  const fadeTimersRef = useRef<{ [key: number]: number }>({});

  // 1. IntersectionObserver: strictly track when the user is actively viewing the carousel
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        // Considered viewing when intersecting and meaningfully visible in the viewport
        const isViewing =
          entry.isIntersecting &&
          (entry.intersectionRatio >= 0.25 ||
            (entry.boundingClientRect.top < window.innerHeight * 0.75 &&
              entry.boundingClientRect.bottom > window.innerHeight * 0.25));
        setIsInView(isViewing);
      },
      {
        threshold: [0, 0.1, 0.25, 0.35, 0.5, 0.75, 1.0],
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 2. Tab visibility tracking: mute immediately when tab is in background
  useEffect(() => {
    const handleVis = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, []);

  const isUserViewingCarousel = isInView && isTabVisible && !isModalOpen;
  const isAudioActive = isUserViewingCarousel && !isMuted;

  // Track window resize for responsive slide spacing
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const spacing = useMemo(() => {
    if (windowWidth < 480) return 138;
    if (windowWidth < 640) return 165;
    if (windowWidth < 1024) return 230;
    return 290;
  }, [windowWidth]);

  // Circular offset function: calculates shortest distance around ring
  const getOffset = useCallback((index: number, active: number, count: number) => {
    let diff = index - active;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  }, []);

  // Slide navigation
  const handlePrev = useCallback(() => {
    setActiveIndex(prev => (prev - 1 + total) % total);
    setProgress(0);
  }, [total]);

  const handleNext = useCallback(() => {
    setActiveIndex(prev => (prev + 1) % total);
    setProgress(0);
  }, [total]);

  // 1. Auto-advance timer (pauses when user hovers, drags, or carousel is out of view)
  useEffect(() => {
    if (isHovered || isDragging || !isUserViewingCarousel) return;

    const intervalStep = 50;
    const totalSteps = (CYCLE_TIME_SECONDS * 1000) / intervalStep;
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount += 1;
      const pct = Math.min((stepCount / totalSteps) * 100, 100);
      setProgress(pct);

      if (stepCount >= totalSteps) {
        clearInterval(timer);
        handleNext();
      }
    }, intervalStep);

    return () => clearInterval(timer);
  }, [isHovered, isDragging, isUserViewingCarousel, handleNext, activeIndex]);

  // 2. Audio & Video Playback: strictly active ONLY when the user is viewing the carousel
  useEffect(() => {
    // Stop all audio fade timers
    Object.values(fadeTimersRef.current).forEach(id => cancelAnimationFrame(id));
    fadeTimersRef.current = {};

    // If the user is NOT viewing the carousel (scrolled away, modal open, or tab hidden):
    if (!isUserViewingCarousel) {
      videoRefs.current.forEach(vid => {
        if (!vid) return;
        vid.muted = true;
        vid.volume = 0;
        if (!vid.paused) {
          vid.pause();
        }
      });
      return;
    }

    // User IS viewing the carousel:
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;

      const isCurrentActive = idx === activeIndex;

      if (isCurrentActive) {
        // Active video plays
        const shouldHaveAudio = !isMuted;
        vid.muted = !shouldHaveAudio;

        // Play video
        const playPromise = vid.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            vid.muted = true;
            setIsMuted(true);
            vid.play().catch(() => {});
          });
        }

        if (shouldHaveAudio) {
          // Smooth volume fade-in over 450ms from 0 to current target volume
          vid.volume = 0;
          const startTime = performance.now();
          const targetVol = volume;
          const fadeDuration = 450;

          const stepFade = (time: number) => {
            const elapsed = time - startTime;
            const factor = Math.min(elapsed / fadeDuration, 1);
            if (vid) {
              // Smooth easing curve for audio
              vid.volume = factor * factor * targetVol;
            }
            if (factor < 1) {
              fadeTimersRef.current[idx] = requestAnimationFrame(stepFade);
            }
          };

          fadeTimersRef.current[idx] = requestAnimationFrame(stepFade);
        } else {
          vid.volume = 0;
        }
      } else {
        // Non-active videos: smoothly fade volume down before pausing
        if (!vid.paused && vid.volume > 0) {
          const startTime = performance.now();
          const initVol = vid.volume;
          const fadeDuration = 250;

          const stepFadeDown = (time: number) => {
            const elapsed = time - startTime;
            const factor = Math.min(elapsed / fadeDuration, 1);
            if (vid) {
              vid.volume = Math.max(0, initVol * (1 - factor));
            }
            if (factor < 1) {
              fadeTimersRef.current[idx] = requestAnimationFrame(stepFadeDown);
            } else if (vid) {
              vid.pause();
              vid.muted = true;
            }
          };

          fadeTimersRef.current[idx] = requestAnimationFrame(stepFadeDown);
        } else {
          vid.pause();
          vid.muted = true;
          vid.volume = 0;
        }
      }
    });

    prevActiveRef.current = activeIndex;

    return () => {
      Object.values(fadeTimersRef.current).forEach(id => cancelAnimationFrame(id));
    };
  }, [activeIndex, isMuted, volume, isUserViewingCarousel]);

  // 3. Drag / Swipe gestures for silky smooth slide interaction
  const handlePointerDown = (clientX: number) => {
    isMouseDownRef.current = true;
    setIsDragging(true);
    startXRef.current = clientX;
  };

  const handlePointerMove = (clientX: number) => {
    if (!isMouseDownRef.current) return;
    const diff = clientX - startXRef.current;
    setDragOffset(diff * 0.8);
  };

  const handlePointerUp = () => {
    if (!isMouseDownRef.current) return;
    isMouseDownRef.current = false;
    setIsDragging(false);

    if (dragOffset < -60) {
      handleNext();
    } else if (dragOffset > 60) {
      handlePrev();
    }
    setDragOffset(0);
  };

  // Click on a card
  const handleCardClick = (idx: number, offset: number, project: Project) => {
    if (Math.abs(dragOffset) > 10) return; // Ignore clicks if dragging
    if (offset === 0) {
      // Center card clicked -> open full modal preview
      onSelectProject(project);
    } else {
      // Neighbor card clicked -> slide it smoothly to center!
      setActiveIndex(idx);
      setProgress(0);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrev, handleNext]);

  const activeProject = items[activeIndex];

  return (
    <motion.div
      ref={containerRef}
      className={styles.container}
      initial={{ opacity: 0, y: 35 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        handlePointerUp();
      }}
    >
      {/* Floating Header Controls */}
      <div className={styles.controlsBar}>
        {/* Active Title + Countdown Progress Pill */}
        <div className={styles.statusPill}>
          <span className={styles.livePulse} />
          <span className={styles.statusText}>
            {activeProject?.title}
            &nbsp;·&nbsp;
            {!isUserViewingCarousel
              ? 'Fuera de vista'
              : isHovered
              ? 'En pausa'
              : `Auto en ${Math.max(1, Math.ceil(((100 - progress) / 100) * CYCLE_TIME_SECONDS))}s`}
          </span>
          <div className={styles.miniProgressTrack}>
            <div className={styles.miniProgressFill} style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Audio Control Pill with gentle volume slider */}
        <div className={`${styles.audioGroup} ${isAudioActive ? styles.audioGroupActive : ''}`}>
          <button
            className={`${styles.audioBtn} ${isAudioActive ? styles.audioBtnActive : ''}`}
            onClick={() => setIsMuted(prev => !prev)}
            aria-label="Control de sonido"
          >
            {isAudioActive ? (
              <>
                <FiVolume2 size={15} />
                <span>Sonido Suave</span>
              </>
            ) : (
              <>
                <FiVolumeX size={15} />
                <span>
                  {!isUserViewingCarousel && !isMuted ? 'Mudo (Fuera de vista)' : 'Silenciado'}
                </span>
              </>
            )}
          </button>

          {/* Safe Volume Slider (5% to 35% safe range) */}
          <div className={styles.volumeSliderWrap}>
            <input
              type="range"
              min="0.05"
              max="0.35"
              step="0.01"
              value={volume}
              onChange={e => {
                const newVol = parseFloat(e.target.value);
                setVolume(newVol);
                if (isMuted) setIsMuted(false);
              }}
              className={styles.volumeSlider}
              style={{
                background: `linear-gradient(90deg, #2563eb 0%, #ff6b00 ${((volume - 0.05) / 0.3) * 100}%, rgba(148, 163, 184, 0.3) ${((volume - 0.05) / 0.3) * 100}%)`,
              }}
              title={`Volumen: ${Math.round(volume * 100)}%`}
            />
            <span className={styles.volumeLabel}>{Math.round(volume * 100)}%</span>
          </div>
        </div>
      </div>

      {/* 3D Viewport - Tobogán Curved Track */}
      <div
        className={styles.viewport3D}
        onMouseDown={e => handlePointerDown(e.clientX)}
        onMouseMove={e => handlePointerMove(e.clientX)}
        onMouseUp={handlePointerUp}
        onTouchStart={e => handlePointerDown(e.touches[0].clientX)}
        onTouchMove={e => handlePointerMove(e.touches[0].clientX)}
        onTouchEnd={handlePointerUp}
        onTouchCancel={handlePointerUp}
      >
        {/* Glowing Decorative Tobogán Slide Rail */}
        <svg className={styles.toboganRail} viewBox="0 0 1000 120" fill="none">
          <defs>
            <linearGradient id="toboganGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e40af" stopOpacity="0" />
              <stop offset="20%" stopColor="#2563eb" stopOpacity="0.6" />
              <stop offset="45%" stopColor="#ff6b00" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#ff8533" stopOpacity="0.95" />
              <stop offset="80%" stopColor="#2563eb" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#1e40af" stopOpacity="0" />
            </linearGradient>
            <filter id="railFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          {/* Parabolic curved slide path */}
          <path
            d="M 50 20 Q 500 110 950 20"
            stroke="url(#toboganGlow)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#railFilter)"
          />
        </svg>

        {/* Navigation Arrow Left */}
        <button
          className={`${styles.navBtn} ${styles.prevBtn}`}
          onClick={e => {
            e.stopPropagation();
            handlePrev();
          }}
          aria-label="Video anterior"
        >
          <FiChevronLeft size={24} />
        </button>

        {/* 3D Sliding Cards along the Tobogán Ramp */}
        {items.map((project, idx) => {
          const offset = getOffset(idx, activeIndex, total);
          const isCenter = offset === 0;
          const isVisible = Math.abs(offset) <= 3;

          // Parabolic slide curve calculation:
          // X: offset times spacing + dynamic drag
          const x = offset * spacing + dragOffset;
          // Y: smooth parabolic drop into the center dip (Tobogán effect)
          const y = Math.pow(Math.abs(offset), 1.62) * 16;
          // 3D Banking: banked rotation around Y and Z
          const rotateY = -offset * 13;
          const rotateZ = offset * 2.8;

          // Scale & depth
          const scale = isCenter
            ? 1.08
            : Math.max(0.58, 0.88 - (Math.abs(offset) - 1) * 0.14);

          // Opacity & blur with smooth fade-in/out on entering/exiting visible range
          const opacity = isCenter
            ? 1
            : Math.abs(offset) === 1
            ? 0.82
            : Math.abs(offset) === 2
            ? 0.45
            : Math.abs(offset) === 3
            ? 0.15
            : 0;

          const blur = isCenter
            ? 0
            : Math.abs(offset) === 1
            ? 1.5
            : Math.abs(offset) === 2
            ? 3.5
            : 6;

          const zIndex = 30 - Math.abs(offset) * 5;

          return (
            <motion.div
              key={project.id}
              className={`${styles.cardWrapper} ${isCenter ? styles.cardCenterActive : ''}`}
              style={{
                zIndex,
                pointerEvents: isVisible && Math.abs(offset) <= 2 ? 'auto' : 'none',
              }}
              animate={{
                x,
                y,
                rotateY,
                rotateZ,
                scale,
                opacity,
                filter: `blur(${blur}px)`,
              }}
              transition={{
                type: 'spring',
                stiffness: 220,
                damping: 26,
                mass: 0.75,
              }}
              onClick={() => handleCardClick(idx, offset, project)}
            >
              <div className={styles.cardInner}>
                <div className={styles.mediaWrap}>
                  {project.videoType === 'direct' && Math.abs(offset) <= 1 ? (
                    <video
                      ref={el => {
                        videoRefs.current[idx] = el;
                      }}
                      src={project.videoUrl}
                      poster={project.thumbnail}
                      playsInline
                      loop
                      preload={isCenter ? 'auto' : 'metadata'}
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

                  {/* Play & Preview Overlay */}
                  <div className={styles.playOverlay}>
                    <div className={styles.playIcon}>
                      {isCenter ? <FiMaximize2 size={20} /> : <FiPlay size={20} />}
                    </div>
                  </div>

                  {/* Client Tag */}
                  {project.client && (
                    <span className={styles.clientBadge}>{project.client}</span>
                  )}

                  {/* Audio badge on center card */}
                  {isCenter && (
                    <span className={styles.audioStateBadge}>
                      {isAudioActive ? <FiVolume2 size={12} /> : <FiVolumeX size={12} />}
                      <span>{isAudioActive ? `${Math.round(volume * 100)}%` : 'Mute'}</span>
                    </span>
                  )}
                </div>

                {/* Card Meta & Info */}
                <div className={styles.cardInfo}>
                  <h4 className={styles.cardTitle}>{project.title}</h4>
                  <div className={styles.cardMeta}>
                    <span>{project.duration} min</span>
                    <span className={styles.metaDot}>•</span>
                    <span>{project.editingTime}</span>
                  </div>

                  {isCenter && (
                    <div className={styles.centerPrompt}>
                      <FiEye size={13} />
                      <span>Click para ampliar</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}

        {/* Navigation Arrow Right */}
        <button
          className={`${styles.navBtn} ${styles.nextBtn}`}
          onClick={e => {
            e.stopPropagation();
            handleNext();
          }}
          aria-label="Siguiente video"
        >
          <FiChevronRight size={24} />
        </button>
      </div>

      {/* Slide Pagination Dots */}
      <div className={styles.dotsRow}>
        {items.map((_, i) => (
          <button
            key={i}
            className={`${styles.dot} ${i === activeIndex ? styles.dotActive : ''}`}
            onClick={() => {
              setActiveIndex(i);
              setProgress(0);
            }}
            aria-label={`Ir al video ${i + 1}`}
          />
        ))}
      </div>
    </motion.div>
  );
}
