import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { FiArrowDown } from 'react-icons/fi';
import gsap from 'gsap';
import ThreeScene from '../../components/MotionElements/ThreeScene';
import AnimatedGrid from '../../components/AnimatedGrid';
import ToboganCarousel from '../../components/ToboganCarousel';
import ProjectModal from '../../components/ProjectModal';
import { profile } from '../../data/profile';
import { projects, Project } from '../../data/projects';
import styles from './Home.module.css';

export default function Home() {
  const heroRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.3 });
      tl.fromTo('.hero-line', { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power3.out' })
        .fromTo('.hero-label', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.4')
        .fromTo('.hero-title .word', { opacity: 0, y: 70, rotateX: -30 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.9, ease: 'power4.out', stagger: 0.15 }, '-=0.2')
        .fromTo('.hero-desc', { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
        .fromTo('.hero-ctas', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
        .fromTo('.hero-carousel', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.2')
        .fromTo('.hero-scroll', { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.2');
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const scrollToPortfolio = () => {
    document.getElementById('portfolio')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" ref={heroRef} className={styles.hero}>
      {/* Three.js background - Planet / Orb centered */}
      <div className={styles.threeContainer}>
        <ThreeScene className={styles.threeScene} />
      </div>

      {/* Lighter Background gradients with subtle blue & orange tints */}
      <div className={styles.bgGradient1} />
      <div className={styles.bgGradient2} />

      {/* Animated square grid fading only into the next section */}
      <AnimatedGrid fade="bottom" />

      <div className={styles.content}>
        {/* Top label with dual-color flag lines */}
        <div className={styles.topRow}>
          <span className={`hero-line ${styles.lineBlue}`} />
          <span className={`hero-label ${styles.label} text-mono`}>
            {profile.name} &nbsp;·&nbsp; Editor de Video &nbsp;·&nbsp; Contenido Digital
          </span>
          <span className={`hero-line ${styles.lineOrange}`} />
        </div>

        {/* Main title - "Bienvenidos a mi portafolio" */}
        <h1 className={`hero-title ${styles.title}`} ref={titleRef}>
          <span className="word" style={{ display: 'inline-block', overflow: 'hidden' }}>
            Bienvenidos a mi
          </span>
          <br />
          <span className={`word ${styles.titleAccent}`} style={{ display: 'inline-block', overflow: 'hidden' }}>
            portafolio
          </span>
        </h1>

        {/* Description */}
        <p className={`hero-desc ${styles.desc}`} ref={subtitleRef}>
          {profile.bio}
        </p>

        {/* CTA Button */}
        <div className={`hero-ctas ${styles.ctas}`}>
          <button className={styles.ctaPrimary} onClick={scrollToPortfolio}>
            <span>Ver Proyectos</span>
            <FiArrowDown size={16} />
          </button>
        </div>

        {/* Carrusel Tobogán Dinámico 3D de Videos */}
        <div className="hero-carousel" style={{ width: '100%' }}>
          <ToboganCarousel
            projects={projects}
            onSelectProject={setSelectedProject}
            isModalOpen={!!selectedProject}
          />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className={`hero-scroll ${styles.scrollIndicator}`}>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <FiArrowDown size={18} />
        </motion.div>
        <span className={styles.scrollText}>Desplaza</span>
      </div>

      {/* Modal for previewing video clicked from the carousel */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
