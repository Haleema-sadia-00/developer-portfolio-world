import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import {
  filterProjects,
  projects,
  statusLabel,
  type Project,
  type ProjectFilter,
} from './data/projects';
import { initialCameraState, type CameraState } from './lib/camera';
import { nextTheme, resolveTheme, type Theme } from './lib/theme';
import { isWebGLAvailable } from './lib/webgl';
import { useReducedMotion } from './hooks/useReducedMotion';

const Scene = lazy(() => import('./components/Scene'));

const CONTACT = {
  email: 'haleemaa.sadiaa.official@gmail.com',
  github: 'https://github.com/Haleema-sadia-00',
  linkedin: 'https://www.linkedin.com/in/haleemaa-sadiaa',
};

const skills = [
  'Flutter & Dart',
  'React & TypeScript',
  'Three.js / React Three Fiber',
  'Node.js & Express',
  'Laravel & PHP',
  'WordPress',
  'Python automation',
  'GSAP & Motion',
  'Figma',
  'Git & GitHub',
];

const filters: Array<{ id: ProjectFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live demos' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'coming', label: 'Coming · sample' },
];

function initialTheme(): Theme {
  try {
    return resolveTheme(
      window.localStorage.getItem('portfolio-theme'),
      window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true,
    );
  } catch {
    return 'dark';
  }
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [selected, setSelected] = useState<Project | null>(null);
  const [filter, setFilter] = useState<ProjectFilter>('all');
  const [sceneMounted, setSceneMounted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [progress, setProgress] = useState(12);
  const reducedMotion = useReducedMotion();
  const webgl = useMemo(() => isWebGLAvailable(), []);
  const cameraState = useRef<CameraState>(initialCameraState());
  const visibleProjects = useMemo(() => filterProjects(projects, filter), [filter]);

  // Cursor glow (desktop, motion-safe)
  const glowX = useMotionValue(-400);
  const glowY = useMotionValue(-400);
  const springX = useSpring(glowX, { stiffness: 120, damping: 20 });
  const springY = useSpring(glowY, { stiffness: 120, damping: 20 });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  // Lazy-load the 3D chunk after the hero text has painted.
  useEffect(() => {
    if (!webgl) return;
    let idleId: number | undefined;
    const timer = window.setTimeout(() => setSceneMounted(true), 900);
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(() => setSceneMounted(true), { timeout: 900 });
    }
    return () => {
      window.clearTimeout(timer);
      if (idleId !== undefined && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [webgl]);

  // Loading progress: climbs to 90 while the scene loads, completes on ready.
  useEffect(() => {
    if (!webgl || sceneReady) return;
    const id = window.setInterval(
      () => setProgress((p) => Math.min(90, p + Math.random() * 14)),
      160,
    );
    return () => window.clearInterval(id);
  }, [webgl, sceneReady]);

  // GSAP: scroll-driven camera move + section reveals (lazy-loaded chunk).
  useEffect(() => {
    if (reducedMotion) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    void (async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(cameraState.current, {
          x: 2.4,
          y: 1.7,
          z: 9.2,
          lookY: 1.5,
          lookX: 0.5,
          ease: 'none',
          scrollTrigger: {
            trigger: '#projects',
            start: 'top bottom',
            end: 'top 15%',
            scrub: 0.6,
          },
        });
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 36 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 88%' },
            },
          );
        });
      });
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      glowX.set(e.clientX - 220);
      glowY.set(e.clientY - 220);
    },
    [glowX, glowY, reducedMotion],
  );

  const showLoader = webgl && !sceneReady;
  const displayProgress = sceneReady ? 100 : progress;
  const heroWords = ['Haleema', 'Sadia'];

  return (
    <div className="app" onPointerMove={onPointerMove}>
      {!reducedMotion && (
        <motion.div className="cursor-glow" style={{ x: springX, y: springY }} aria-hidden="true" />
      )}

      <AnimatePresence>
        {showLoader && (
          <motion.div
            className="loader"
            role="status"
            aria-label="Loading 3D scene"
            exit={{ opacity: 0, transition: { duration: 0.55 } }}
          >
            <div className="loader-ring" aria-hidden="true" />
            <p>Building the 3D world… {Math.round(displayProgress)}%</p>
            <div className="loader-bar" aria-hidden="true">
              <motion.span
                animate={{ width: `${displayProgress}%` }}
                transition={{ ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="nav">
        <a className="brand" href="#top" aria-label="Haleema Sadia — home">
          <span className="brand-mark" aria-hidden="true" />
          Haleema Sadia
        </a>
        <nav aria-label="Sections">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <motion.button
          type="button"
          className="theme-toggle"
          whileTap={reducedMotion ? undefined : { scale: 0.92 }}
          onClick={() => setTheme((t) => nextTheme(t))}
          aria-label={`Switch to ${nextTheme(theme)} mode`}
        >
          {theme === 'dark' ? '☀ Light' : '☾ Dark'}
        </motion.button>
      </header>

      <main id="top">
        <section className="hero" aria-label="Introduction">
          <div className="hero-scene" aria-hidden={!webgl}>
            {webgl && sceneMounted ? (
              <Suspense fallback={null}>
                <Scene
                  projects={projects}
                  selectedId={selected?.id ?? null}
                  onSelect={setSelected}
                  theme={theme}
                  reducedMotion={reducedMotion}
                  cameraState={cameraState}
                  onReady={() => setSceneReady(true)}
                />
              </Suspense>
            ) : (
              <div className="hero-fallback-bg" />
            )}
          </div>
          <div className="hero-shade" aria-hidden="true" />

          <div className="hero-content">
            <motion.p
              className="eyebrow"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Software engineer · Burewala, Punjab · building in public
            </motion.p>
            <h1 aria-label="Haleema Sadia">
              {heroWords.map((word, i) => (
                <motion.span
                  key={word}
                  className="hero-word"
                  aria-hidden="true"
                  initial={reducedMotion ? false : { opacity: 0, y: 44, rotateX: 40 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ duration: 0.75, delay: 0.12 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              ))}
            </h1>
            <motion.p
              className="hero-copy"
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              I build Flutter apps, React web experiences and practical AI tools. This 3D world is
              my portfolio home — every portal is a real project or an honestly labelled plan.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
            >
              <a className="btn btn-primary" href="#projects">
                Explore projects
              </a>
              <a className="btn btn-ghost" href={CONTACT.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </motion.div>

            {webgl ? (
              <div className="portal-chips" aria-label="Project portals">
                <span className="portal-hint">Tap a floating portal — or pick here:</span>
                <div className="chip-row">
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`chip${selected?.id === p.id ? ' chip-active' : ''}`}
                      style={{ '--accent': p.accent } as React.CSSProperties}
                      onClick={() => setSelected(p)}
                    >
                      <span className="chip-dot" aria-hidden="true" />
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="webgl-fallback" role="note">
                Your browser could not start WebGL, so the 3D island is hidden. All projects are
                listed below in the 2D grid.
              </p>
            )}
          </div>
          <a className="scroll-cue" href="#projects" aria-label="Scroll to projects">
            ↓
          </a>
        </section>

        <section id="projects" className="section" aria-labelledby="projects-heading">
          <div className="reveal">
            <p className="eyebrow">Selected work</p>
            <h2 id="projects-heading">Projects, honestly labelled</h2>
            <p className="section-copy">
              Live demos open without sign-up. In-progress work says so. Sample slots are plans from
              my 50-project playbook — not built yet, and never dressed up as finished.
            </p>
          </div>
          <div className="filter-row reveal" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`chip${filter === f.id ? ' chip-active' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="project-grid">
            <AnimatePresence mode="popLayout">
              {visibleProjects.map((p) => (
                <motion.article
                  key={p.id}
                  layout={!reducedMotion}
                  className="project-card reveal"
                  style={{ '--accent': p.accent } as React.CSSProperties}
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="card-top">
                    <span className="card-orb" aria-hidden="true" />
                    <span className={`status status-${p.status}`}>{statusLabel[p.status]}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p className="card-tagline">{p.tagline}</p>
                  <p>{p.description}</p>
                  <ul className="stack-list" aria-label="Tech stack">
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <div className="card-actions">
                    <button type="button" className="btn btn-small" onClick={() => setSelected(p)}>
                      Details
                    </button>
                    {p.liveUrl && (
                      <a
                        className="btn btn-small btn-primary"
                        href={p.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Live demo ↗
                      </a>
                    )}
                    {p.repoUrl && (
                      <a
                        className="btn btn-small btn-ghost"
                        href={p.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Code ↗
                      </a>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        </section>

        <section id="about" className="section" aria-labelledby="about-heading">
          <div className="reveal">
            <p className="eyebrow">About</p>
            <h2 id="about-heading">Learning fast, shipping honestly</h2>
            <p className="section-copy">
              I graduated in BS Software Engineering in May 2026 and I am building my portfolio in
              public: small, finished, working projects first, then flagships. I use AI assistance
              openly as a tool — the code, tests and decisions here are mine to explain.
            </p>
          </div>
          <ul className="skill-cloud reveal" aria-label="Skills">
            {skills.map((s, i) => (
              <motion.li
                key={s}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
              >
                {s}
              </motion.li>
            ))}
          </ul>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-heading">
          <div className="reveal">
            <p className="eyebrow">Contact</p>
            <h2 id="contact-heading">Let&apos;s build something useful</h2>
            <p className="section-copy">
              Open to remote internships, junior roles and small freelance projects in Flutter, web
              and AI automation.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={`mailto:${CONTACT.email}`}>
                {CONTACT.email}
              </a>
              <a className="btn btn-ghost" href={CONTACT.linkedin} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
              <a className="btn btn-ghost" href={CONTACT.github} target="_blank" rel="noreferrer">
                GitHub ↗
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Built with React Three Fiber, GSAP and Motion. 3D scene generated entirely from code — no
          external models. Sample slots are labelled; no invented metrics.
        </p>
      </footer>

      <AnimatePresence>
        {selected && (
          <>
            <motion.button
              type="button"
              className="panel-backdrop"
              aria-label="Close project details"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            />
            <motion.aside
              className="project-panel"
              role="dialog"
              aria-modal="false"
              aria-label={`${selected.title} details`}
              style={{ '--accent': selected.accent } as React.CSSProperties}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <button
                type="button"
                className="panel-close"
                aria-label="Close"
                onClick={() => setSelected(null)}
              >
                ✕
              </button>
              <span className={`status status-${selected.status}`}>
                {statusLabel[selected.status]}
              </span>
              <h3>{selected.title}</h3>
              <p className="card-tagline">{selected.tagline}</p>
              <p>{selected.description}</p>
              <ul className="stack-list" aria-label="Tech stack">
                {selected.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div className="card-actions">
                {selected.liveUrl && (
                  <a
                    className="btn btn-primary"
                    href={selected.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open live demo ↗
                  </a>
                )}
                {selected.repoUrl && (
                  <a
                    className="btn btn-ghost"
                    href={selected.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View code ↗
                  </a>
                )}
                {!selected.liveUrl && !selected.repoUrl && (
                  <p className="panel-note">No link yet — this is a labelled sample slot.</p>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
