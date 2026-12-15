'use client';

import Image from 'next/image';
import Lenis from 'lenis';
import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const projects = [
  {
    name: 'Evolve Sphere Consulting',
    image: '/projects/evolve.webp',
    alt: 'Evolve Sphere Consulting website for executive leadership coaching',
  },
  {
    name: 'Inner Harbor',
    image: '/projects/inner.webp',
    alt: 'Inner Harbor website featuring a family retreat in nature',
  },
  {
    name: 'Reuben Chumba',
    image: '/images/choice-small.png',
    alt: 'Reuben Chumba electrical engineer portfolio website',
  },
  {
    name: 'MadGraphix',
    image: '/projects/madg.webp',
    alt: 'MadGraphix creative services website',
  },
  {
    name: 'Ziatech',
    image: '/projects/ziatech.webp',
    alt: 'Ziatech software development website',
  },
];

function IntroLoader({ loaderRef }) {
  return (
    <div
      ref={loaderRef}
      className='hero-loader'
      role='status'
      aria-label='Made to matter'
    >
      <div className='hero-loader-copy' aria-hidden='true'>
        {['made', 'to', 'matter'].map((word) => (
          <div className='hero-loader-line' key={word}>
            <span className='hero-loader-word'>{word}</span>
            <span className='hero-loader-wipe' />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const eyebrowRef = useRef(null);
  const headingRef = useRef(null);
  const centerTileRef = useRef(null);
  const loaderRef = useRef(null);
  const [isLoaderVisible, setIsLoaderVisible] = useState(true);

  useGSAP(
    () => {
      const hero = heroRef.current;
      const centerTile = centerTileRef.current;
      const loader = loaderRef.current;

      if (!hero || !centerTile) return undefined;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setIsLoaderVisible(false);
        return undefined;
      }

      const documentRoot = document.documentElement;
      const previousOverflow = documentRoot.style.overflow;
      const lenis = new Lenis({ autoRaf: false });
      const updateScrollTrigger = () => ScrollTrigger.update();
      const tick = (time) => lenis.raf(time * 1000);

      lenis.on('scroll', updateScrollTrigger);
      gsap.ticker.add(tick);

      if (loader) {
        documentRoot.style.overflow = 'hidden';
        lenis.stop();
      } else {
        lenis.start();
      }

      const scrollTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '+=150%',
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      scrollTimeline
        .to(
          [eyebrowRef.current, headingRef.current],
          { opacity: 0, duration: 0.32, ease: 'none' },
          0.1,
        )
        .to(
          centerTile,
          {
            width: () => Math.max(0, document.documentElement.clientWidth - 20),
            height: () =>
              Math.max(
                0,
                parseFloat(window.getComputedStyle(hero).height) - 20,
              ),
            duration: 0.75,
            ease: 'power2.inOut',
          },
          0.25,
        );

      if (loader) {
        const words = gsap.utils.toArray('.hero-loader-word', loader);
        const wipes = gsap.utils.toArray('.hero-loader-wipe', loader);

        gsap.set(hero, {
          y: 18,
          scale: 0.985,
          filter: 'brightness(0.76)',
          transformOrigin: '50% 50%',
        });

        const introTimeline = gsap.timeline({
          onComplete: () => {
            gsap.set(hero, { clearProps: 'transform,filter' });
            documentRoot.style.overflow = previousOverflow;
            lenis.start();
            setIsLoaderVisible(false);
          },
        });

        words.forEach((word, index) => {
          const start = index * 0.72;
          introTimeline
            .fromTo(
              word,
              { xPercent: -12 },
              { xPercent: 0, duration: 0.66, ease: 'power3.out' },
              start,
            )
            .fromTo(
              wipes[index],
              { xPercent: 0 },
              { xPercent: 110, duration: 0.66, ease: 'power3.inOut' },
              start,
            );
        });

        introTimeline
          .to(loader, { yPercent: -100, duration: 1.05, ease: 'power4.inOut' }, '>-0.01')
          .to(
            hero,
            {
              y: -10,
              scale: 1.012,
              filter: 'brightness(1.08)',
              duration: 0.84,
              ease: 'power3.out',
            },
            '<',
          )
          .to(
            hero,
            {
              y: 0,
              scale: 1,
              filter: 'brightness(1)',
              duration: 0.72,
              ease: 'power2.out',
            },
            '-=0.24',
          );
      }

      ScrollTrigger.refresh();

      return () => {
        gsap.ticker.remove(tick);
        lenis.off('scroll', updateScrollTrigger);
        lenis.destroy();
        documentRoot.style.overflow = previousOverflow;
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <section ref={heroRef} className='portfolio-hero'>
        <p ref={eyebrowRef} className='portfolio-hero-eyebrow'>
          <span aria-hidden='true'>↳</span> ABOUT US
        </p>

        <h1 ref={headingRef} className='portfolio-hero-title'>
          <span>Made to</span>
          <span>matter.</span>
        </h1>

        <div
          className='hero-project-strip'
          role='list'
          aria-label='Selected projects'
        >
          {projects.map((project, index) => (
            <div
              key={project.name}
              ref={index === 2 ? centerTileRef : undefined}
              className={`hero-project-tile hero-project-tile-${index + 1}`}
              role='listitem'
            >
              <Image
                src={project.image}
                alt={project.alt}
                fill
                priority={index === 2}
                sizes={
                  index === 2
                    ? '100vw'
                    : '(max-width: 767px) 48vw, 384px'
                }
                className='hero-project-image'
              />
            </div>
          ))}
        </div>
      </section>

      <section className='hero-statement'>
        <p>
          I build websites that help property businesses{' '}
          <span>get seen and sell online.</span>
        </p>
      </section>

      {isLoaderVisible && <IntroLoader loaderRef={loaderRef} />}
    </div>
  );
}
