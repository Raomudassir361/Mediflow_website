import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Applies smooth, GPU-composited GSAP entrance & ScrollTrigger reveal animations
 * to `[data-gsap="reveal"]` blocks and `[data-gsap="stagger"]` -> `[data-gsap="card"]` grids
 * inside the given container ref.
 */
export function useGsapPageAnimations(containerRef, deps = []) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const revealEls = gsap.utils.toArray('[data-gsap="reveal"]', root);
      revealEls.forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.55,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            once: true,
          },
        });
      });

      const staggerContainers = gsap.utils.toArray('[data-gsap="stagger"]', root);
      staggerContainers.forEach((container) => {
        const cards = gsap.utils.toArray('[data-gsap="card"]', container);
        if (!cards.length) return;
        gsap.from(cards, {
          y: 18,
          opacity: 0,
          scale: 0.985,
          duration: 0.45,
          stagger: 0.055,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: container,
            start: 'top 92%',
            once: true,
          },
        });
      });

      const heroItems = gsap.utils.toArray('[data-gsap="hero-item"]', root);
      if (heroItems.length) {
        gsap.from(heroItems, {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    }, root);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export { gsap, ScrollTrigger };
