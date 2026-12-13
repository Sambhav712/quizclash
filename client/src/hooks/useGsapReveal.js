import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ANIMATION_DURATION,
  ANIMATION_EASE,
  ANIMATION_OFFSET,
  ANIMATION_STAGGER,
} from '../constants/animation.constants.js';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function useGsapReveal(options = {}) {
  const ref = useRef(null);
  const {
    y = ANIMATION_OFFSET.SECTION_Y,
    duration = ANIMATION_DURATION.SLOW,
    ease = ANIMATION_EASE.OUT,
    delay = 0,
    scroll = true,
  } = options;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const config = {
        opacity: 0,
        y,
        duration,
        delay,
        ease,
        clearProps: 'transform,opacity',
      };
      if (scroll) {
        config.scrollTrigger = {
          trigger: el,
          start: 'top 86%',
          once: true,
        };
      }
      gsap.from(el, config);
    }, el);

    return () => ctx.revert();
  }, [y, duration, ease, delay, scroll]);

  return ref;
}

export function useStaggerIn(selector, options = {}) {
  const containerRef = useRef(null);
  const {
    y = ANIMATION_OFFSET.SUBTLE_Y,
    duration = ANIMATION_DURATION.MEDIUM,
    stagger = ANIMATION_STAGGER.DEFAULT,
    ease = ANIMATION_EASE.OUT,
    scroll = true,
    depsKey = '',
  } = options;

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const targets = container.querySelectorAll(selector);
      if (!targets.length) return;
      const config = {
        opacity: 0,
        y,
        duration,
        stagger,
        ease,
        clearProps: 'transform,opacity',
      };
      if (scroll) {
        config.scrollTrigger = {
          trigger: container,
          start: 'top 84%',
          once: true,
        };
      }
      gsap.from(targets, config);
    }, container);

    return () => ctx.revert();
  }, [selector, y, duration, stagger, ease, scroll, depsKey]);

  return containerRef;
}

export function useCountUp(targetValue, options = {}) {
  const ref = useRef(null);
  const {
    duration = ANIMATION_DURATION.COUNT_UP,
    ease = ANIMATION_EASE.OUT,
    suffix = '',
  } = options;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const numericTarget = Number(targetValue) || 0;

    if (prefersReducedMotion()) {
      el.textContent = `${Math.round(numericTarget)}${suffix}`;
      return undefined;
    }

    const counter = { val: 0 };
    const ctx = gsap.context(() => {
      gsap.to(counter, {
        val: numericTarget,
        duration,
        ease,
        onUpdate: () => {
          if (el) {
            el.textContent = `${Math.round(counter.val)}${suffix}`;
          }
        },
      });
    }, el);

    return () => ctx.revert();
  }, [targetValue, duration, ease, suffix]);

  return ref;
}

