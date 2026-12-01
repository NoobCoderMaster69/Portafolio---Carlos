import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function splitTextIntoSpans(element: HTMLElement): HTMLSpanElement[] {
  const text = element.textContent || '';
  element.textContent = '';
  return text.split('').map(char => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.display = 'inline-block';
    element.appendChild(span);
    return span;
  });
}

export function createTextReveal(element: HTMLElement | null, delay = 0) {
  if (!element) return;
  const spans = splitTextIntoSpans(element);
  gsap.fromTo(
    spans,
    { opacity: 0, y: 50, rotateX: -90 },
    {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.6,
      ease: 'power3.out',
      stagger: 0.03,
      delay,
    }
  );
}

export function createScrollReveal(
  elements: NodeListOf<Element> | Element[],
  options?: gsap.TweenVars
) {
  Array.from(elements).forEach(el => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 80 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        ...options,
      }
    );
  });
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * factor;
}

export const EASING = {
  cinematic: 'power4.inOut',
  smooth: 'power3.out',
  bounce: 'back.out(1.7)',
  elastic: 'elastic.out(1, 0.5)',
} as const;
