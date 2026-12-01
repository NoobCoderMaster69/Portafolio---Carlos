import { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FiMail, FiPhone, FiArrowUpRight, FiCopy, FiCheck } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { profile, ContactChannel } from '../../data/profile';
import { projects, Project } from '../../data/projects';
import { ContactOrbitPlanet } from '../../components/MotionElements';
import ProjectModal from '../../components/ProjectModal';
import styles from './Contact.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const getIcon = (type: ContactChannel['type']) => {
    switch (type) {
      case 'whatsapp':
        return <FaWhatsapp size={26} />;
      case 'phone':
        return <FiPhone size={24} />;
      default:
        return <FiMail size={24} />;
    }
  };

  const handleCopy = (id: string, text: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.contact-heading span', { opacity: 0, y: 70 }, {
        opacity: 1, y: 0, duration: 1.0, ease: 'power4.out', stagger: 0.1,
        scrollTrigger: { trigger: '.contact-heading', start: 'top 85%', toggleActions: 'play none none reverse' },
      });
      gsap.fromTo('.contact-card-item', { opacity: 0, y: 40, scale: 0.96 }, {
        opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: '.contact-grid', start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="contact" ref={sectionRef} className={`${styles.section} section`}>
      <div className={styles.bgGlow} />

      <div className={styles.container}>
        {/* Top split: Contact headings + 3D Orbiting Thumbnail Planet */}
        <div className={styles.heroRow}>
          <div className={styles.heroTextCol}>
            {/* Label */}
            <div className={styles.labelRow}>
              <span className={`text-mono ${styles.sectionLabel}`}>04 / Contacto</span>
            </div>

            {/* Heading */}
            <div className={`contact-heading ${styles.heading}`}>
              {['Hablemos', 'de tu', 'proyecto'].map((word, i) => (
                <span key={i} className={styles.headingWord}>
                  {word}
                </span>
              ))}
            </div>

            {/* Intro text */}
            <motion.p
              className={styles.intro}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Disponible para proyectos de edición audiovisual, creación de contenido publicitario y redes sociales. Contáctame por cualquiera de mis canales oficiales:
            </motion.p>
          </div>

          <div className={styles.planetCol}>
            <ContactOrbitPlanet projects={projects} onSelectProject={setSelectedProject} />
          </div>
        </div>

        {/* 4 Official Contact Cards Grid */}
        <div className={`contact-grid ${styles.contactGrid}`}>
          {profile.contacts.map((item) => {
            const isBlue = item.type === 'whatsapp' || item.type === 'email-secondary';
            const isCopied = copiedId === item.id;

            return (
              <motion.a
                key={item.id}
                href={item.url}
                target={item.type === 'whatsapp' ? '_blank' : '_self'}
                rel="noopener noreferrer"
                className={`contact-card-item ${styles.card} ${isBlue ? styles.cardBlue : styles.cardOrange}`}
                whileHover={{ y: -6, scale: 1.015 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
              >
                {/* Flag Accent Stripe on card left edge */}
                <div className={`${styles.cardFlagAccent} ${isBlue ? styles.accentBlue : styles.accentOrange}`} />

                <div className={styles.cardHeader}>
                  <div className={`${styles.iconWrap} ${isBlue ? styles.iconWrapBlue : styles.iconWrapOrange}`}>
                    {getIcon(item.type)}
                  </div>
                  <span className={`${styles.badge} ${isBlue ? styles.badgeBlue : styles.badgeOrange}`}>
                    {item.badge}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <span className={styles.cardTitle}>{item.title}</span>
                  <span className={styles.cardValue}>{item.value}</span>
                  <span className={styles.cardDesc}>{item.description}</span>
                </div>

                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    onClick={(e) => handleCopy(item.id, item.value, e)}
                    className={styles.copyBtn}
                    title="Copiar al portapapeles"
                  >
                    {isCopied ? <FiCheck size={14} color="#16a34a" /> : <FiCopy size={14} />}
                    <span>{isCopied ? '¡Copiado!' : 'Copiar'}</span>
                  </button>

                  <div className={styles.actionPrompt}>
                    <span>
                      {item.type === 'whatsapp'
                        ? 'Chatear'
                        : item.type === 'phone'
                        ? 'Llamar'
                        : 'Enviar'}
                    </span>
                    <FiArrowUpRight size={16} className={styles.actionArrow} />
                  </div>
                </div>
              </motion.a>
            );
          })}
        </div>

        {/* Outro */}
        <div className={styles.outro}>
          <div className={styles.outroLine} />
          <motion.p
            className={styles.outroText}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            Edición audiovisual de alto impacto con CapCut y Canva · Venezuela
          </motion.p>
          <div className={styles.outroLine} />
        </div>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}
