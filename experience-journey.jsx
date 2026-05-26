import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EXPERIENCES = [
  {
    id: '01',
    name: 'Ulamifood',
    role: 'Freelance Content Creator',
    period: 'Apr 2025 - Present',
    tag: 'Content Creation',
    tagTone: 'purple',
    timelineIcon: 'briefcase',
    logo: 'images/ulamifood-logo.png',
    logoAlt: 'Ulamifood logo',
    bullets: [
      'Create Instagram content for a frozen food brand',
      'Design promotional visuals and social content',
      'Improve brand engagement through creative content'
    ]
  },
  {
    id: '02',
    name: 'PT Sumber Prima Mitra Sejahtera',
    role: 'Graphic Designer Intern',
    period: 'Mar 2025 - Jul 2026',
    tag: 'Graphic Design',
    tagTone: 'purple',
    timelineIcon: 'pencil',
    logo: 'images/pt-sumber-prima-logo.png',
    logoAlt: 'PT Sumber Prima Mitra Sejahtera — Sharp Point logo',
    bullets: [
      'Design promotional materials for events',
      'Create product catalogs',
      'Build 3D building visualizations using SketchUp'
    ]
  },
  {
    id: '03',
    name: 'Bali Kos Content Project',
    role: 'Content Creator',
    period: 'Jan 2025 - Present',
    tag: 'Content Creation',
    tagTone: 'mint',
    timelineIcon: 'rocket',
    logo: 'images/umah-dewata-logo.png',
    logoAlt: 'Umah Dewata logo',
    logoClass: 'journey-card__logo--emblem',
    bullets: [
      'Create Instagram content for Bali rental/kos service',
      'Focus on reels and short-form content',
      'Engage young audience and newcomers in Bali'
    ]
  },
  {
    id: '04',
    name: 'Growbalization Events',
    role: 'Design & Social Media',
    period: 'December 2025 - May 2026',
    tag: 'Event Design',
    tagTone: 'rose',
    timelineIcon: 'star',
    logo: 'images/growbalization-logo.png',
    logoAlt: 'Growbalization Events — Dies Natalis PIB College logo',
    logoClass: 'journey-card__logo--growbal',
    bullets: [
      'Design large-scale billboard and event posters',
      'Create main event key visuals',
      'Manage Instagram content for event promotion'
    ]
  }
];

const ease = [0.22, 1, 0.36, 1];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 28, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.75, ease }
  }
};

function TimelineIcon({ type }) {
  const paths = {
    briefcase: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 7V6a3 3 0 0 1 6 0v1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="4" y="8" width="16" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M4 12h16" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
    pencil: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20l2-1 11-11 3 3L8 22l-4 1 1-4Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="m13 6 3 3" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    ),
    rocket: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3c3 4 4 8 4 12a4 4 0 0 1-8 0c0-4 1-8 4-12Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="13" r="2" fill="currentColor" />
        <path d="M8 18c-2 1-3 3-3 3s2-1 3-3M16 18c2 1 3 3 3 3s-2-1-3-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
    star: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.5 14.2 9l5.8.5-4.4 3.8 1.4 5.7L12 16.8 7 19l1.4-5.7L4 9.5 9.8 9 12 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    )
  };

  return <span className="journey-timeline-icon__glyph">{paths[type]}</span>;
}

function JourneyCard({ item, index, reduceMotion }) {
  return (
    <motion.article
      className="journey-card"
      variants={fadeUp}
      whileHover={reduceMotion ? undefined : { y: -10, transition: { duration: 0.35, ease } }}
    >
      <div className="journey-card__top">
        <div className={`journey-card__logo${item.logoClass ? ` ${item.logoClass}` : ''}`}>
          {item.logo ? (
            <img src={item.logo} alt={item.logoAlt} loading="lazy" />
          ) : (
            <span className="journey-card__glyph" aria-hidden="true">{item.logoGlyph}</span>
          )}
        </div>
        <span className="journey-card__index">{item.id}</span>
      </div>
      <h3>{item.name}</h3>
      <p className="journey-card__role">{item.role}</p>
      <time>{item.period}</time>
      <ul>
        {item.bullets.map(bullet => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      <div className="journey-card__footer">
        <span className={`journey-tag journey-tag--${item.tagTone}`}>{item.tag}</span>
        <span className="journey-card__spark" aria-hidden="true">✦</span>
      </div>
      <span className="journey-card__glow" aria-hidden="true" style={{ '--card-i': index }} />
    </motion.article>
  );
}

function ExperienceJourney() {
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: '-8% 0px' });
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveStep(prev => (prev + 1) % EXPERIENCES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [inView, reduceMotion]);

  return (
    <div className="journey" ref={sectionRef}>
      <div className="journey-deco journey-deco--planet" aria-hidden="true">
        <span className="journey-planet__ring" />
        <span className="journey-planet__star">✦</span>
      </div>

      <motion.header
        className="journey-header"
        variants={container}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
      >
        <motion.p className="eyebrow journey-eyebrow" variants={fadeUp}>
          <span className="journey-eyebrow__diamond" aria-hidden="true">◇</span>
          EXPERIENCE
        </motion.p>
        <motion.h2 className="section-title journey-title" variants={fadeUp}>
          My <span>Journey</span> So Far.
          <span className="journey-title__scribble" aria-hidden="true" />
        </motion.h2>
        <motion.p className="journey-lead" variants={fadeUp}>
          A collection of meaningful projects and experiences that shaped my growth, skills, and creativity.
        </motion.p>
      </motion.header>

      <motion.div
        className="journey-timeline"
        aria-hidden="true"
        variants={container}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
      >
        <svg className="journey-timeline__wave" viewBox="0 0 1200 48" preserveAspectRatio="none">
          <path
            d="M0,24 C120,8 240,40 360,24 S600,8 720,24 960,40 1080,24 1200,24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="6 10"
            strokeLinecap="round"
          />
        </svg>
        <div className="journey-timeline__nodes">
          {EXPERIENCES.map((item, index) => (
            <motion.div
              key={item.id}
              className="journey-timeline__node"
              variants={fadeUp}
              animate={
                reduceMotion
                  ? undefined
                  : { y: [0, -7, 0], transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: index * 0.35 } }
              }
            >
              <span className="journey-timeline-icon">
                <TimelineIcon type={item.timelineIcon} />
              </span>
              <span className="journey-timeline__pulse" />
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="journey-grid"
        variants={container}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
      >
        {EXPERIENCES.map((item, index) => (
          <JourneyCard key={item.id} item={item} index={index} reduceMotion={reduceMotion} />
        ))}
      </motion.div>

      <motion.div
        className="journey-footer"
        variants={fadeUp}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
      >
        <span className="journey-footer__icon" aria-hidden="true">✦</span>
        <p>Every project is a step forward. More experiences, more growth, more impact.</p>
        <a className="journey-footer__arrow" href="#portfolio" aria-label="View portfolio">
          →
        </a>
      </motion.div>

      <div className="journey-progress" aria-hidden="true">
        {EXPERIENCES.map((item, index) => (
          <span
            key={item.id}
            className={index === activeStep ? 'is-active' : ''}
          />
        ))}
      </div>
    </div>
  );
}

function mountExperienceJourney() {
  const mount = document.getElementById('experience-journey-root');
  if (!mount) return;
  createRoot(mount).render(<ExperienceJourney />);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountExperienceJourney);
} else {
  mountExperienceJourney();
}
