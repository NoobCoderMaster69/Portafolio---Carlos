import { useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiCheck } from 'react-icons/fi';
import { profile } from '../../data/profile';
import styles from './About.module.css';

gsap.registerPlugin(ScrollTrigger);

const SKILLS_CREATIVE = [
  'Edición y montaje dinámico',
  'Ritmo audiovisual para redes sociales (Reels, TikTok, Shorts)',
  'Diseño gráfico y recursos visuales con Canva',
  'Subtitulado interactivo y efectos visuales en CapCut',
  'Optimización y adaptación de formatos comerciales',
  'Cortes de ritmo y sincronización musical',
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      // Parallax on avatar only on desktop two-column layout
      mm.add('(min-width: 901px)', () => {
        gsap.to('.about-avatar', {
          y: -60,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.5,
          },
        });
      });

      // Staggered text reveals
      gsap.fromTo('.about-text-item', { opacity: 0, x: -40 }, {
        opacity: 1, x: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.about-text-col', start: 'top 80%', toggleActions: 'play none none reverse' },
      });

      // Tool cards
      gsap.fromTo('.tool-card', { opacity: 0, y: 40, scale: 0.9 }, {
        opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.08, ease: 'back.out(1.5)',
        scrollTrigger: { trigger: '.tools-grid', start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    }, sectionRef);
    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section id="about" ref={sectionRef} className={`${styles.section} section`}>
      <div className={styles.bgGlow} />

      <div className={styles.container}>
        {/* Section header */}
        <div className={styles.header}>
          <div className={styles.labelRow}>
            <span className={`text-mono ${styles.sectionLabel}`}>03 / Sobre Mí</span>
          </div>
          <h2 className={styles.title}>
            El editor
            <span className={styles.titleAccent}> detrás
            <br />del encuadre</span>
          </h2>
        </div>

        {/* Main grid: image + text */}
        <div className={styles.mainGrid}>
          {/* Avatar column */}
          <div className={styles.avatarCol}>
            <div className="about-avatar">
              <div className={styles.avatarFrame}>
                <img
                  src="./public/images/profile.jpg"
                  alt={`Foto de ${profile.name}`}
                  className={styles.avatar}
                  loading="lazy"
                />
                <div className={styles.avatarOverlay} />
              </div>
              {/* Floating badge */}
              <motion.div
                className={styles.badge}
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className={styles.badgeNum}>{profile.stats[0].value}</span>
                <span className={styles.badgeLabel}>{profile.stats[0].label}</span>
              </motion.div>
            </div>
          </div>

          {/* Text column */}
          <div className={`about-text-col ${styles.textCol}`}>
            <p className={`about-text-item ${styles.bio}`}>{profile.bio}</p>
            <p className={`about-text-item ${styles.longBio}`}>{profile.longBio}</p>

            {/* Stats row */}
            {profile.stats.length > 1 && (
              <div className={`about-text-item ${styles.statsRow}`}>
                {profile.stats.slice(1).map(s => (
                  <div key={s.label} className={styles.statBlock}>
                    <span className={styles.statValue}>{s.value}</span>
                    <span className={styles.statLabel}>{s.label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Creative skills */}
            <div className={`about-text-item ${styles.skillsList}`}>
              <h3 className={styles.skillsTitle}>Especialidades creativas</h3>
              <ul>
                {SKILLS_CREATIVE.map(skill => (
                  <li key={skill} className={styles.skillItem}>
                    <FiCheck size={14} className={styles.checkIcon} />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Tools grid */}
        <div className={styles.toolsSection}>
          <h3 className={`about-text-item ${styles.toolsTitle}`}>Herramientas y software</h3>
          <div className={`tools-grid ${styles.toolsGrid}`}>
            {profile.tools.map(tool => (
              <motion.div
                key={tool.name}
                className={`tool-card ${styles.toolCard} ${tool.level === 'primary' ? styles.toolPrimary : ''}`}
                whileHover={{ y: -4, borderColor: tool.color }}
                transition={{ duration: 0.2 }}
                style={{ ['--tool-color' as string]: tool.color } as any}
              >
                <div className={styles.toolDot} style={{ background: tool.color }} />
                <span className={styles.toolName}>{tool.name}</span>
                {tool.level === 'primary' && (
                  <span className={styles.toolBadge}>Dominio</span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
