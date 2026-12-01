import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { FiPlay, FiClock, FiZap } from 'react-icons/fi';
import { Project } from '../../data/projects';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
  project: Project;
  index: number;
  onClick: (project: Project) => void;
}

export default function ProjectCard({ project, index, onClick }: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || window.matchMedia('(hover: none)').matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <motion.div
      ref={cardRef}
      className={styles.card}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
        transition: 'transform 0.15s ease',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onClick(project)}
    >
      {/* Thumbnail */}
      <div className={styles.thumbnail}>
        <img
          src={project.thumbnail}
          alt={project.title}
          className={styles.img}
          loading="lazy"
        />

        <div className={styles.overlay}>
          <motion.div
            className={styles.playBtn}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <FiPlay size={22} />
          </motion.div>
        </div>

        {project.client && (
          <span className={styles.clientTag}>
            {project.client}
          </span>
        )}
      </div>

      {/* Info */}
      <div className={styles.info}>
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.desc}>{project.description}</p>

        <div className={styles.meta}>
          {project.duration && (
            <span className={styles.metaItem}>
              <FiClock size={12} /> {project.duration} min
            </span>
          )}
          {project.editingTime && (
            <span className={styles.editingBadge}>
              <FiZap size={11} /> Edición: {project.editingTime}
            </span>
          )}
        </div>

        <div className={styles.tags}>
          {project.tags.slice(0, 3).map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      </div>

      {/* Hover glow */}
      <div className={styles.glow} />
    </motion.div>
  );
}
