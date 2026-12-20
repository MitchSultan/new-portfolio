'use client';

import Image from 'next/image';
import Lenis from 'lenis';
import { useRef } from 'react';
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

export default function Hero() {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const projectTrackRef = useRef(null);
  const firstProjectSetRef = useRef(null);

  useGSAP(
    () => {
      const hero = heroRef.current;
      const projectTrack = projectTrackRef.current;
      const firstProjectSet = firstProjectSetRef.current;

      if (!hero || !projectTrack || !firstProjectSet) return undefined;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return undefined;
      }

      const lenis = new Lenis({ autoRaf: false });
      const updateScrollTrigger = () => ScrollTrigger.update();
      const tick = (time) => lenis.raf(time * 1000);

      lenis.on('scroll', updateScrollTrigger);
      gsap.ticker.add(tick);
      lenis.start();

      const getTrackStart = () =>
        (window.innerWidth - firstProjectSet.getBoundingClientRect().width) / 2;

      gsap.fromTo(
        projectTrack,
        { x: getTrackStart },
        {
          x: () =>
            getTrackStart() - firstProjectSet.getBoundingClientRect().width,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );

      ScrollTrigger.refresh();

      return () => {
        gsap.ticker.remove(tick);
        lenis.off('scroll', updateScrollTrigger);
        lenis.destroy();
      };
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef}>
      <section ref={heroRef} className='portfolio-hero'>
        <p className='portfolio-hero-eyebrow'>
          <span aria-hidden='true'></span> Mitch Sultan, Nairobi Web Developer
        </p>

        <h1 className='portfolio-hero-title'>
          <span>Made to</span>
          <span>matter.</span>
        </h1>

        <div className='hero-project-viewport'>
          <div className='hero-project-strip' ref={projectTrackRef}>
            {[false, true].map((isDuplicate) => (
              <div
                key={isDuplicate ? 'duplicate' : 'primary'}
                ref={isDuplicate ? undefined : firstProjectSetRef}
                className='hero-project-set'
                role='list'
                aria-label={isDuplicate ? undefined : 'Selected projects'}
                aria-hidden={isDuplicate || undefined}
              >
                {projects.map((project, index) => (
                  <div
                    key={project.name}
                    className={`hero-project-tile hero-project-tile-${index + 1}`}
                    role='listitem'
                  >
                    <Image
                      src={project.image}
                      alt={project.alt}
                      fill
                      priority={!isDuplicate && index === 2}
                      sizes='(max-width: 767px) 48vw, 384px'
                      className='hero-project-image'
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className='hero-statement'>
        <p>
          I build websites that help property businesses{' '}
          <br></br><span>get seen and sell online.</span>
        </p>
      </section>
    </div>
  );
}
