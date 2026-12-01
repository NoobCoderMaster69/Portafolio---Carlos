export interface ContactChannel {
  id: string;
  type: 'email-primary' | 'email-secondary' | 'whatsapp' | 'phone';
  title: string;
  value: string;
  url: string;
  icon: 'mail' | 'whatsapp' | 'phone';
  badge: string;
  description: string;
}

export interface Tool {
  name: string;
  icon: string;
  level: 'primary' | 'secondary';
  color: string;
  badge?: string;
  description?: string;
}

export const profile = {
  name: 'Carlos Gonzalez',
  artisticName: 'Carlos Gonzalez',
  tagline: 'Editor de Video',
  bio: 'Editor de video enfocado en contenido publicitario, dinámico y redes sociales con CapCut y Canva.',
  longBio: `Me especializo en edición de video dinámica y atractiva, transformando contenido en piezas audiovisuales de alto impacto que conectan con la audiencia y potencian la presencia digital de marcas y negocios.

Con enfoque en ritmo, narrativa visual, subtítulos llamativos y montaje optimizado para plataformas digitales, cada proyecto está diseñado para captar y retener la atención.`,
  email: 'cg9477083@gmail.com',
  emailPrimary: 'cg9477083@gmail.com',
  emailSecondary: 'gonzalezanotti@gmail.com',
  phone: '+58 424-4258944',
  whatsappUrl: 'https://wa.me/584244258944?text=Hola%20Carlos,%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar',
  contacts: [
    {
      id: 'email-main',
      type: 'email-primary',
      title: 'Correo Principal',
      value: 'cg9477083@gmail.com',
      url: 'mailto:cg9477083@gmail.com',
      icon: 'mail',
      badge: 'Principal',
      description: 'Canal oficial para propuestas y proyectos',
    },
    {
      id: 'email-sec',
      type: 'email-secondary',
      title: 'Correo Secundario',
      value: 'gonzalezanotti@gmail.com',
      url: 'mailto:gonzalezanotti@gmail.com',
      icon: 'mail',
      badge: 'Alternativo',
      description: 'Contacto directo de respaldo',
    },
    {
      id: 'whatsapp',
      type: 'whatsapp',
      title: 'WhatsApp Directo',
      value: '+58 424-4258944',
      url: 'https://wa.me/584244258944?text=Hola%20Carlos,%20vi%20tu%20portafolio%20y%20me%20gustar%C3%ADa%20conversar',
      icon: 'whatsapp',
      badge: 'Respuesta Rápida',
      description: 'Chatea conmigo directamente',
    },
    {
      id: 'phone',
      type: 'phone',
      title: 'Llamada Telefónica',
      value: '+58 424-4258944',
      url: 'tel:+584244258944',
      icon: 'phone',
      badge: 'Móvil',
      description: 'Atención directa vía llamada',
    },
  ] as ContactChannel[],
  tools: [
    {
      name: 'CapCut',
      icon: 'capcut',
      level: 'primary',
      color: '#00D2FF',
      badge: 'Dominio',
      description: 'Edición y montaje dinámico, ritmo visual, efectos y subtitulado interactivo.',
    },
    {
      name: 'Canva',
      icon: 'canva',
      level: 'primary',
      color: '#00C4CC',
      badge: 'Dominio',
      description: 'Ediciones gráficas, portadas, piezas publicitarias y recursos visuales animados.',
    },
    {
      name: 'Motion Graphics',
      icon: 'motion',
      level: 'primary',
      color: '#ff6b00',
      badge: 'Especialidad',
      description: 'Animación de textos, títulos dinámicos, transiciones y gráficos en movimiento.',
    },
    {
      name: 'Inteligencia Artificial (Gemini)',
      icon: 'ai',
      level: 'primary',
      color: '#3b82f6',
      badge: 'Flujo IA',
      description: 'Uso de Gemini y herramientas de IA para guiones, ideas creativas y apoyo visual.',
    },
    {
      name: 'Diseño de Ritmo y SFX',
      icon: 'audio',
      level: 'secondary',
      color: '#10b981',
      badge: 'Audio',
      description: 'Sincronización musical, cortes al beat y efectos de sonido para mayor retención.',
    },
    {
      name: 'Formatos Digitales',
      icon: 'formats',
      level: 'secondary',
      color: '#a855f7',
      badge: 'Redes',
      description: 'Adaptación optimizada para Reels, TikTok, YouTube Shorts y pautas comerciales.',
    },
  ] as Tool[],
  stats: [] as { label: string; value: string }[],
};
