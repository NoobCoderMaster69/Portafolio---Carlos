import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { projects, Project } from '../../data/projects';
import ProjectCard from '../../components/ProjectCard';
import ProjectModal from '../../components/ProjectModal';
import styles from './Portfolio.module.css';

gsap.registerPlugin(ScrollTrigger);

const ITEMS_PER_PAGE = 6;

export default function Portfolio() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const totalPages = Math.ceil(projects.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentProjects = projects.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.portfolio-header', { opacity: 0, y: 50 }, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: '.portfolio-header', start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="portfolio" ref={sectionRef} className={`${styles.section} section`}>
      <div className={styles.bgAccent} />

      {/* Header */}
      <div className={`portfolio-header ${styles.header}`}>
        <div className={styles.labelRow}>
          <span className={`text-mono ${styles.sectionLabel}`}>02 / Portafolio</span>
        </div>
        <h2 className={styles.title}>
          Videos
          <span className={styles.titleAccent}> Destacados</span>
        </h2>
        <p className={styles.subtitle}>
          Una selección de piezas comerciales, promocionales y contenido dinámico editado para marcas y redes sociales.
        </p>
      </div>

      {/* Page indicator info */}
      <div className={styles.paginationInfo}>
        <span className={styles.pageCountText}>
          Mostrando {startIndex + 1} - {Math.min(startIndex + ITEMS_PER_PAGE, projects.length)} de {projects.length} videos
        </span>
      </div>

      {/* Gallery grid with animation on page change */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          className={styles.grid}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.35 }}
        >
          {currentProjects.map((project, i) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={i}
              onClick={setSelectedProject}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination controls with arrows and numbers */}
      <div className={styles.pagination}>
        <button
          className={`${styles.pageBtn} ${styles.arrowBtn}`}
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Página anterior"
        >
          <FiChevronLeft size={18} />
          <span className={styles.arrowLabel}>Anterior</span>
        </button>

        <div className={styles.pageNumbers}>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              className={`${styles.pageNumberBtn} ${currentPage === page ? styles.pageActive : ''}`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          className={`${styles.pageBtn} ${styles.arrowBtn}`}
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Página siguiente"
        >
          <span className={styles.arrowLabel}>Siguiente</span>
          <FiChevronRight size={18} />
        </button>
      </div>

      {/* Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
