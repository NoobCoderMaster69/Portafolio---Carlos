import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiX, FiClock, FiTag, FiZap } from 'react-icons/fi';
import { Project } from '../../data/projects';
import styles from './ProjectModal.module.css';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [project]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const getEmbedUrl = (p: Project) => {
    if (p.videoType === 'youtube') {
      const id = p.videoUrl.includes('embed/') ? p.videoUrl : p.videoUrl;
      return id;
    }
    if (p.videoType === 'vimeo') {
      return p.videoUrl.replace('vimeo.com/', 'player.vimeo.com/video/');
    }
    return p.videoUrl;
  };

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
          >
            {/* Close button */}
            <button className={styles.closeBtn} onClick={onClose} aria-label="Cerrar">
              <FiX size={20} />
            </button>

            {/* Video player */}
            <div className={styles.videoWrapper}>
              {project.videoType === 'direct' ? (
                <video
                  className={styles.video}
                  src={project.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                />
              ) : (
                <iframe
                  className={styles.iframe}
                  src={getEmbedUrl(project)}
                  title={project.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
            </div>

            {/* Info */}
            <div className={styles.info}>
              <div className={styles.header}>
                <div>
                  {project.client && (
                    <span className={styles.clientTag}>
                      <FiTag size={12} /> Cliente: {project.client}
                    </span>
                  )}
                  <h2 className={styles.title}>{project.title}</h2>
                </div>
                <div className={styles.meta}>
                  {project.duration && (
                    <span className={styles.metaItem}>
                      <FiClock size={13} /> Duración: {project.duration} min
                    </span>
                  )}
                  {project.editingTime && (
                    <span className={styles.editingHighlight}>
                      <FiZap size={13} /> Tiempo de edición del video: {project.editingTime}
                    </span>
                  )}
                </div>
              </div>

              <p className={styles.desc}>{project.description}</p>

              <div className={styles.tags}>
                {project.tags.map(tag => (
                  <span key={tag} className={styles.tag}>{tag}</span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
