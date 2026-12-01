import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { id: 'home',      label: 'Inicio' },
  { id: 'portfolio', label: 'Portafolio' },
  { id: 'about',     label: 'Sobre mí' },
  { id: 'contact',   label: 'Contacto' },
];

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [active,   setActive]   = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Intersection observer to highlight active section (works even for tall sections on mobile)
  useEffect(() => {
    const sections = NAV_LINKS.map(l => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(s => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const scrollTo = useCallback((id: string) => {
    const wasMenuOpen = menuOpen;
    setMenuOpen(false);
    setActive(id);

    const performScroll = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const navOffset = id === 'home' ? 0 : 72;
      const targetTop =
        id === 'home'
          ? 0
          : Math.max(0, el.getBoundingClientRect().top + window.scrollY - navOffset);
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    };

    if (wasMenuOpen) {
      window.setTimeout(performScroll, 60);
    } else {
      performScroll();
    }
  }, [menuOpen]);

  return (
    <motion.nav
      className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className={styles.inner}>
        {/* Logo */}
        <button type="button" className={styles.logo} onClick={() => scrollTo('home')}>
          <span className={styles.logoDot} />
          <span className={styles.logoText}>Mi Portafolio</span>
        </button>

        {/* Desktop nav */}
        <ul className={styles.links}>
          {NAV_LINKS.map(link => (
            <li key={link.id}>
              <button
                type="button"
                className={`${styles.link} ${active === link.id ? styles.linkActive : ''}`}
                onClick={() => scrollTo(link.id)}
              >
                {link.label}
                {active === link.id && (
                  <motion.span
                    className={styles.linkUnderline}
                    layoutId="nav-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* Right Actions: Theme toggle + CTA + Hamburger */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          >
            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
            <span className={styles.themeLabel}>
              {theme === 'dark' ? 'Claro' : 'Oscuro'}
            </span>
          </button>

          <button type="button" className={styles.cta} onClick={() => scrollTo('contact')}>
            Contáctame
          </button>

          <button
            type="button"
            className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          >
            {NAV_LINKS.map((link, i) => (
              <motion.button
                key={link.id}
                type="button"
                className={`${styles.mobileLink} ${active === link.id ? styles.mobileLinkActive : ''}`}
                onClick={() => scrollTo(link.id)}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className={styles.mobileIndex}>0{i + 1}</span>
                {link.label}
              </motion.button>
            ))}
            <button
              type="button"
              className={styles.mobileCta}
              onClick={() => scrollTo('contact')}
            >
              Contáctame
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
