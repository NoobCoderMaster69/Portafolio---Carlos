import { motion } from 'motion/react';
import { FiMail, FiPhone, FiArrowUp } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { profile } from '../../data/profile';
import styles from './Footer.module.css';

export default function Footer() {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        {/* Brand */}
        <motion.div
          className={styles.brand}
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className={styles.brandLogo}>
            <span className={styles.brandDot} />
            <span className={styles.brandName}>{profile.name}</span>
          </div>
          <p className={styles.brandTagline}>{profile.tagline} · Contenido Digital</p>
        </motion.div>

        {/* Official Contact Links (Only the requested channels) */}
        <motion.div
          className={styles.contactLinks}
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <motion.a
            href={`mailto:${profile.emailPrimary}`}
            className={styles.contactItem}
            title="Correo Principal"
            whileHover={{ y: -3, color: '#ff6b00' }}
          >
            <FiMail size={18} />
            <span className={styles.contactItemText}>{profile.emailPrimary}</span>
          </motion.a>

          <motion.a
            href={`mailto:${profile.emailSecondary}`}
            className={styles.contactItem}
            title="Correo Secundario"
            whileHover={{ y: -3, color: '#2563eb' }}
          >
            <FiMail size={18} />
            <span className={styles.contactItemText}>{profile.emailSecondary}</span>
          </motion.a>

          <motion.a
            href={profile.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.contactItem} ${styles.contactItemHighlight}`}
            title="WhatsApp Directo"
            whileHover={{ y: -3 }}
          >
            <FaWhatsapp size={19} />
            <span className={styles.contactItemText}>{profile.phone}</span>
          </motion.a>

          <motion.a
            href={`tel:${profile.phone.replace(/[\s-]/g, '')}`}
            className={styles.contactItem}
            title="Llamada Telefónica"
            whileHover={{ y: -3, color: '#ff6b00' }}
          >
            <FiPhone size={17} />
            <span className={styles.contactItemText}>{profile.phone}</span>
          </motion.a>
        </motion.div>

        {/* Bottom row */}
        <div className={styles.bottom}>
          <span className={styles.copyright}>
            &copy; {new Date().getFullYear()} {profile.name}. Todos los derechos reservados.
          </span>
          <button className={styles.scrollTopBtn} onClick={scrollTop} aria-label="Volver arriba">
            <FiArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
