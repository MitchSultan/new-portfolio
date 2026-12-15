'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

const BAND_COUNT = 5;
const BAND_DURATION = 0.38;
const BAND_STAGGER = 0.045;
const PAGE_DRIFT_DURATION = 0.56;

export default function PageTransition({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef(null);
  const pageRef = useRef(null);
  const overlayRef = useRef(null);
  const bandsRef = useRef([]);
  const transitionActiveRef = useRef(false);
  const currentPathRef = useRef(pathname);

  const { contextSafe } = useGSAP(
    () => {
      gsap.set(bandsRef.current, { xPercent: -100 });
    },
    { scope: rootRef },
  );

  const revealPage = contextSafe(() => {
    const page = pageRef.current;
    const bands = bandsRef.current;

    if (!page || bands.length !== BAND_COUNT) return;

    gsap.set(page, { x: 18 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(page, { clearProps: 'transform' });
          gsap.set(bands, { xPercent: -100 });
          page.inert = false;
          page.removeAttribute('aria-busy');
          overlayRef.current?.setAttribute('data-active', 'false');
          transitionActiveRef.current = false;
        },
      })
      .to(page, { x: 0, duration: PAGE_DRIFT_DURATION, ease: 'power2.out' }, 0)
      .to(
        bands,
        {
          xPercent: 100,
          duration: BAND_DURATION,
          stagger: BAND_STAGGER,
          ease: 'power3.inOut',
        },
        0,
      );
  });

  useEffect(() => {
    const handleClick = contextSafe((event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      const anchor =
        target instanceof Element ? target.closest('a[href]') : null;

      if (
        !anchor ||
        anchor.target ||
        anchor.hasAttribute('download') ||
        anchor.closest('[data-no-page-transition]')
      ) {
        return;
      }

      const destination = new URL(anchor.href, window.location.href);

      if (
        destination.origin !== window.location.origin ||
        destination.pathname === window.location.pathname
      ) {
        return;
      }

      event.preventDefault();
      if (transitionActiveRef.current) return;

      const routeHref = `${destination.pathname}${destination.search}`;
      const navigationHref = `${routeHref}${destination.hash}`;
      router.prefetch(routeHref);

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(navigationHref);
        return;
      }

      const page = pageRef.current;
      const bands = bandsRef.current;
      const overlay = overlayRef.current;

      if (!page || !overlay || bands.length !== BAND_COUNT) {
        router.push(navigationHref);
        return;
      }

      transitionActiveRef.current = true;
      page.inert = true;
      page.setAttribute('aria-busy', 'true');
      overlay.setAttribute('data-active', 'true');

      gsap
        .timeline({
          onComplete: () => {
            router.push(navigationHref);
          },
        })
        .to(page, { x: 18, duration: PAGE_DRIFT_DURATION, ease: 'power2.out' }, 0)
        .fromTo(
          bands,
          { xPercent: -100 },
          {
            xPercent: 0,
            duration: BAND_DURATION,
            stagger: BAND_STAGGER,
            ease: 'power3.inOut',
          },
          0,
        );
    });

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [contextSafe, router]);

  useEffect(() => {
    if (pathname === currentPathRef.current) return;

    currentPathRef.current = pathname;
    if (!transitionActiveRef.current) return;

    revealPage();
  }, [pathname, revealPage]);

  return (
    <div ref={rootRef}>
      <div ref={pageRef} className='page-transition-content'>
        {children}
      </div>
      <div
        ref={overlayRef}
        className='page-transition-overlay'
        data-active='false'
        aria-hidden='true'
      >
        {Array.from({ length: BAND_COUNT }, (_, index) => (
          <div
            key={index}
            ref={(element) => {
              bandsRef.current[index] = element;
            }}
            className='page-transition-band bg-secondary'
            style={{ top: `${index * 20}%` }}
          />
        ))}
      </div>
    </div>
  );
}
