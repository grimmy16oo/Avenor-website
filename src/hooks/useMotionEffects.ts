import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const revealTargets = [
  '.welcome-line', '.page-heading', '.metric-grid', '.ledger-stats', '.chart-panel',
  '.content-grid', '.transactions-panel', '.ledger-panel', '.credit-hero',
  '.voice-layout', '.profile-hero', '.preferences', '.panel', '.metric-card', '.dues-list-row', '.factor',
  '.step-row', '.verify-item', '.snapshot-metric', '.preference-row', '.parsed-row',
  '.needs-attention', '.attention-item', '.dashboard-due-row', '.profile-readiness',
  '.portfolio-stat-card', '.portfolio-section-card', '.portfolio-control-card',
  '.sme-market-card', '.invoice-app-card', '.request-item',
  '.vault-doc-card', '.pipeline-step', '.assistant-item',
  '.account-type-card', '.sub-plan-card', '.onboarding-form-panel', '.dashboard-pl-summary',
  '.inventory-product-card', '.inventory-selected-panel',
  '.landing-hero-card', '.landing-hero-title', '.landing-chip-row', '.landing-section-heading', '.landing-feature-card', '.landing-metric',
].join(',');

export function useMotionEffects() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const page = document.querySelector<HTMLElement>('.route-transition');
    if (!page) return;

    const observedNodes = new Set<HTMLElement>();
    const scrollCardsSet = new Set<HTMLElement>();
    let parallaxTargets: HTMLElement[] = [];
    let scrollCards: HTMLElement[] = [];
    let cardImages: HTMLElement[] = [];
    let bgLayers: HTMLElement[] = [];

    const observer = !reducedMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            (entry.target as HTMLElement).dataset.reveal = 'visible';
            observer?.unobserve(entry.target);
          });
        }, { threshold: 0.02, rootMargin: '40px 0px 40px 0px' })
      : null;

    const registerElements = () => {
      const rootChild = page.querySelector<HTMLElement>(':scope > div');
      const isSinglePageWrapper =
        rootChild &&
        /vault-page|capital-page|portfolio-page|onboarding-page|subscription-page|investor-dashboard-view/.test(
          rootChild.className,
        );
      const pageBlocks = page.closest('.app-shell')
        ? [...page.querySelectorAll<HTMLElement>(isSinglePageWrapper ? ':scope > div > *' : ':scope > *')]
        : [];
      const nodes = [...new Set([...pageBlocks, ...page.querySelectorAll<HTMLElement>(revealTargets)])];
      nodes.forEach((node, index) => {
        if (observedNodes.has(node)) return;
        observedNodes.add(node);

        const staggerItems = node.matches('.metric-grid, .ledger-stats, .content-grid, .feature-grid, .story-step-list, .dues-list, .verify-grid, .inventory-card-grid, .sme-discovery-list, .invoice-app-list, .requests-list, .vault-list, .pipeline-steps, .account-type-cards, .sub-compare-grid, .portfolio-stat-cards, .assistant-checklist')
          ? [...node.children]
          : [];
        staggerItems.forEach((child, itemIndex) => {
          (child as HTMLElement).style.setProperty('--item-delay', `${Math.min(itemIndex, 7) * 55}ms`);
        });

        if (reducedMotion || !observer) {
          node.dataset.reveal = 'visible';
          return;
        }

        node.dataset.reveal = 'pending';
        node.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 45}ms`);
        observer.observe(node);
      });

      parallaxTargets = [...page.querySelectorAll<HTMLElement>('.welcome-line, .credit-hero, .profile-hero, .voice-orb')];
      scrollCards = [...page.querySelectorAll<HTMLElement>('.panel, .metric-card, .landing-feature-card, .inventory-product-card, .portfolio-stat-card, .sme-market-card, .invoice-app-card, .vault-doc-card, .sub-plan-card, .account-type-card')];
      cardImages = [...page.querySelectorAll<HTMLElement>('.metric-card .metric-hero-img')];
      bgLayers = [...page.querySelectorAll<HTMLElement>('.contour-art, .partner-contours, .hero-decoration')];
      scrollCards.forEach((card, index) => {
        if (!scrollCardsSet.has(card)) {
          scrollCardsSet.add(card);
          card.classList.add('scroll-card');
          card.style.setProperty('--scroll-card-order', String(index));
        }
      });
    };

    registerElements();

    const mutObserver = new MutationObserver(() => {
      registerElements();
      updateParallax();
    });
    mutObserver.observe(page, { childList: true, subtree: true });

    let frame = 0;
    const updateParallax = () => {
      if (reducedMotion || frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const vh = window.innerHeight;
        const center = vh * .49;
        const range = Math.max(1, vh * .76);

        // Batch all DOM reads first to avoid forced synchronous layout thrashing
        const pReads = parallaxTargets.map(node => ({
          node,
          top: node.getBoundingClientRect().top,
        }));
        const cReads = scrollCards.map(card => ({
          card,
          bounds: card.getBoundingClientRect(),
        }));
        const iReads = cardImages.map(img => ({
          img,
          bounds: img.getBoundingClientRect(),
        }));
        const bReads = bgLayers.map(layer => ({
          layer,
          bounds: layer.getBoundingClientRect(),
        }));

        // Batch all style writes
        pReads.forEach(({ node, top }) => {
          const offset = Math.max(-10, Math.min(10, (vh / 2 - top) * 0.024));
          node.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
        });
        cReads.forEach(({ card, bounds }) => {
          if (bounds.bottom < -range || bounds.top > vh + range) return;
          const distance = Math.max(-1, Math.min(1, (bounds.top + bounds.height * .5 - center) / range));
          const depth = 1 - Math.abs(distance);
          card.style.setProperty('--scroll-card-y', `${(distance * 10).toFixed(1)}px`);
          card.style.setProperty('--scroll-card-scale', (0.98 + depth * 0.02).toFixed(4));
          card.style.setProperty('--scroll-card-rotate', `${(distance * 0.35).toFixed(2)}deg`);
        });
        iReads.forEach(({ img, bounds }) => {
          if (bounds.bottom < -range || bounds.top > vh + range) return;
          const dist = Math.max(-1, Math.min(1, (bounds.top + bounds.height * .5 - center) / range));
          img.style.setProperty('--img-parallax-y', `${(dist * -7).toFixed(1)}px`);
        });
        bReads.forEach(({ layer, bounds }) => {
          if (bounds.bottom < -range || bounds.top > vh + range) return;
          const dist = Math.max(-1, Math.min(1, (bounds.top + bounds.height * .5 - center) / range));
          const amplitude = layer.classList.contains('hero-decoration') ? 20 : 12;
          layer.style.setProperty('--bg-parallax-y', `${(dist * amplitude).toFixed(1)}px`);
        });
      });
    };
    window.addEventListener('scroll', updateParallax, { passive: true });
    updateParallax();

    return () => {
      mutObserver.disconnect();
      observer?.disconnect();
      window.removeEventListener('scroll', updateParallax);
      scrollCards.forEach(card => {
        card.classList.remove('scroll-card');
        card.style.removeProperty('z-index');
        ['--scroll-card-order','--scroll-card-y','--scroll-card-scale','--scroll-card-rotate','--scroll-card-depth'].forEach(property => card.style.removeProperty(property));
      });
      cardImages.forEach(img => img.style.removeProperty('--img-parallax-y'));
      bgLayers.forEach(layer => layer.style.removeProperty('--bg-parallax-y'));
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname, search]);

  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.app-shell, .public-shell');
    if (!shell) return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        shell.style.setProperty('--page-scroll-progress', String(scrollable > 0 ? window.scrollY / scrollable : 0));
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname, search]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const app = document.querySelector<HTMLElement>('.app-shell, .public-shell');
    if (!app || !window.matchMedia('(pointer: fine)').matches) return;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    let activeCard: HTMLElement | null = null;
    const move = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('.landing-feature-card, .landing-hero-card, .metric-card, .credit-hero') : null;
      if (activeCard && activeCard !== target) {
        activeCard.style.removeProperty('--tilt-x');
        activeCard.style.removeProperty('--tilt-y');
        activeCard.style.removeProperty('--spot-x');
        activeCard.style.removeProperty('--spot-y');
      }
      activeCard = target;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        app.style.setProperty('--pointer-x', `${pointerX}px`);
        app.style.setProperty('--pointer-y', `${pointerY}px`);
        if (!activeCard) return;
        const bounds = activeCard.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width;
        const y = (pointerY - bounds.top) / bounds.height;
        activeCard.style.setProperty('--tilt-y', `${(x - .5) * 3}deg`);
        activeCard.style.setProperty('--tilt-x', `${(.5 - y) * 2.4}deg`);
        activeCard.style.setProperty('--spot-x', `${x * 100}%`);
        activeCard.style.setProperty('--spot-y', `${y * 100}%`);
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
}
