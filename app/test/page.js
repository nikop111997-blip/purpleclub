'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

/* ---------- EDIT YOUR CONTENT HERE ---------- */
const HERO = {
  intro: 'Together with our families, we joyfully invite you to the opening of',
  title: 'Haveli Rang',
  sub: 'Three rooms, one journey',
  date: 'Opening 12 December 2026',
};
const FRAMES = [
  {
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80',
    date: 'Saturday, 12 December 2026',
    title: 'The Jharokha Room',
    text: 'A quiet window seat with carved jali screens, mirror-work cushions and afternoon light that falls in lattice.',
  },
  {
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80',
    date: 'Saturday, 9 January 2027',
    title: 'The Courtyard Gallery',
    text: 'Painted arches open onto a sunlit court, with works by Rajasthani artists hung along the colonnade.',
  },
  {
    image: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&q=80',
    date: 'Saturday, 6 February 2027',
    title: 'The Rooftop Pavilion',
    text: 'The final stop: a terrace above the old city for evening music, tea and a view across the rooftops.',
  },
];
const TRAVELER_IMAGE = 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80';
/* -------------------------------------------- */

const C = { wine: '#6a0f2b', deep: '#3d0818', green: '#21402d', rose: '#b4506a', mustard: '#c77a12', gold: '#e6c387', cream: '#f6e7d0' };

// Repeating floral damask tile, drawn as an inline SVG background
const tile = (stroke) => {
  const petal = 'M45 12c9 11 9 22 0 33c-9-11-9-22 0-33z';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90'><g fill='none' stroke='${stroke}' stroke-width='1.2'>
  <path d='${petal}'/><path d='${petal}' transform='rotate(90 45 45)'/><path d='${petal}' transform='rotate(180 45 45)'/><path d='${petal}' transform='rotate(270 45 45)'/>
  <path d='${petal}' transform='rotate(45 45 45) scale(.7) translate(19 19)'/><circle cx='45' cy='45' r='4'/>
  <path d='M0 0c10 2 16 8 18 18M90 0c-10 2-16 8-18 18M0 90c10-2 16-8 18-18M90 90c-10-2-16-8-18-18'/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const ARCH =
  'M20 400 V200 A25 25 0 0 1 45 175 A35 35 0 0 1 80 130 A40 40 0 0 1 130 85 A30 30 0 0 1 150 40 ' +
  'A30 30 0 0 1 170 85 A40 40 0 0 1 220 130 A35 35 0 0 1 255 175 A25 25 0 0 1 280 200 V400 Z';

function Pillar({ id }) {
  const lotus = 'M40 0c-14-6-22-22-16-38c8 6 14 14 16 24c2-10 8-18 16-24c6 16-2 32-16 38zM40 0c-6-8-6-22 0-34c6 12 6 26 0 34z';
  const leaf = 'M40 0c-20 0-30-12-30-24c14 2 26 10 30 24z';
  return (
    <svg className="pillar" viewBox="0 0 80 380" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dfae" /><stop offset=".5" stopColor="#d8a95a" /><stop offset="1" stopColor="#f0cf94" />
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`} stroke={`url(#${id})`}>
        <path d="M40 30V372" strokeWidth="3" fill="none" />
        <ellipse cx="40" cy="20" rx="9" ry="15" /><circle cx="40" cy="3" r="3" />
        {[110, 210, 310].map((y) => (<path key={y} d={lotus} transform={`translate(0 ${y})`} />))}
        {[160, 260].map((y) => (<g key={y}><path d={leaf} transform={`translate(0 ${y})`} /><path d={leaf} transform={`translate(80 ${y}) scale(-1 1)`} /></g>))}
        <ellipse cx="40" cy="364" rx="22" ry="9" />
      </g>
    </svg>
  );
}

function ArchFrame({ image, id, frameRef }) {
  return (
    <svg ref={frameRef} className="arch" viewBox="0 0 300 420" role="img" aria-label="Arched window frame">
      <defs>
        <clipPath id={`clip-${id}`}>
          <path d={ARCH} transform="translate(150 220) scale(.86) translate(-150 -220)" />
        </clipPath>
      </defs>
      <path d={ARCH} fill={C.deep} stroke={C.gold} strokeWidth="5" />
      <image href={image} x="20" y="30" width="260" height="370" preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${id})`} />
      <path d={ARCH} fill="none" stroke={C.gold} strokeWidth="1.5" transform="translate(150 220) scale(.86) translate(-150 -220)" />
      <path d={ARCH} fill="none" stroke={C.gold} strokeWidth="1.2" strokeDasharray="2 5" transform="translate(150 220) scale(.94) translate(-150 -220)" />
      <rect x="34" y="372" width="232" height="26" rx="4" fill="#d9772b" />
      <rect x="14" y="398" width="272" height="9" fill={C.gold} />
      <circle cx="150" cy="22" r="5" fill={C.gold} />
    </svg>
  );
}

export default function Page() {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const baseRef = useRef(null);
  const drawRef = useRef(null);
  const gradRef = useRef(null);
  const travelerRef = useRef(null);
  const frameRefs = useRef([]);

  useEffect(() => {
    let ctx;
    const setup = () => {
      ctx = gsap.context(() => {
        const wrap = wrapRef.current;
        const box = wrap.getBoundingClientRect();
        const pts = frameRefs.current.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
        });
        let d = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
          d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
        }
        svgRef.current.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
        gradRef.current.setAttribute('y2', box.height);
        baseRef.current.setAttribute('d', d);
        drawRef.current.setAttribute('d', d);
        const len = drawRef.current.getTotalLength();
        gsap.set(drawRef.current, { strokeDasharray: len, strokeDashoffset: len });

        gsap
          .timeline({ scrollTrigger: { trigger: wrap, start: 'top 60%', end: 'bottom 40%', scrub: 1 } })
          .to(travelerRef.current, { motionPath: { path: baseRef.current, align: baseRef.current, alignOrigin: [0.5, 0.5] }, ease: 'none' }, 0)
          .to(drawRef.current, { strokeDashoffset: 0, ease: 'none' }, 0);

        gsap.utils.toArray('.item').forEach((el) => {
          gsap.from(el.querySelectorAll('.arch, .copy'), {
            opacity: 0, y: 50, duration: 0.9, stagger: 0.15, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 70%' },
          });
        });
      }, wrapRef);
    };
    setup();
    let t;
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { ctx && ctx.revert(); setup(); }, 250); };
    window.addEventListener('resize', onResize);
    window.addEventListener('load', onResize);
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('load', onResize); clearTimeout(t); ctx && ctx.revert(); };
  }, []);

  const bands = ['green', 'rose', 'mustard'];

  return (
    <main className="page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Josefin+Sans:wght@300;400&display=swap');
        .page { background: ${C.deep}; color: ${C.cream}; font-family: 'Josefin Sans', sans-serif; font-weight: 300; overflow-x: hidden; }
        .hero { background-color: ${C.wine}; background-image: ${tile('rgba(240,170,185,.2)')}; min-height: 100vh; display: flex; align-items: center; justify-content: center; gap: clamp(12px, 5vw, 90px); padding: 60px 16px; border-bottom: 3px solid ${C.gold}; }
        .pillar { width: clamp(50px, 9vw, 110px); height: auto; flex: none; }
        .panel { position: relative; width: min(380px, 62vw); aspect-ratio: 300 / 420; }
        .panel svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 18px 30px rgba(0,0,0,.4)); }
        .panel-text { position: absolute; left: 14%; right: 14%; top: 36%; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .panel-text small { font-size: clamp(.6rem, 1.5vw, .8rem); line-height: 1.6; opacity: .85; }
        .panel-text h1 { font-family: 'Cinzel', serif; font-weight: 600; font-size: clamp(1.4rem, 4.4vw, 2.3rem); color: ${C.gold}; margin: 0; letter-spacing: .04em; }
        .panel-text em { font-family: 'Cormorant Garamond', serif; font-size: clamp(.85rem, 2vw, 1.1rem); }
        .panel-text .d { font-size: clamp(.6rem, 1.5vw, .8rem); color: ${C.gold}; letter-spacing: .08em; }
        .wrap { position: relative; }
        .path { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
        .item { position: relative; z-index: 2; min-height: 100vh; display: flex; align-items: center; border-bottom: 3px solid ${C.gold}; }
        .item.green { background-color: ${C.green}; background-image: ${tile('rgba(230,195,135,.14)')}; }
        .item.rose { background-color: ${C.rose}; background-image: ${tile('rgba(255,225,230,.2)')}; }
        .item.mustard { background-color: ${C.mustard}; background-image: ${tile('rgba(255,235,190,.25)')}; }
        .inner { width: 100%; max-width: 1100px; margin: 0 auto; padding: 60px 24px; display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 56px; }
        .item.right .frame { order: 2; }
        .frame { display: flex; justify-content: center; }
        .arch { width: min(330px, 80%); height: auto; filter: drop-shadow(0 20px 36px rgba(0,0,0,.4)); }
        .copy { background: ${C.deep}; border: 1px solid ${C.gold}; outline: 1px solid rgba(230,195,135,.35); outline-offset: 6px; padding: 36px 34px; max-width: 440px; box-shadow: 0 16px 40px rgba(0,0,0,.3); }
        .copy .date { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 1.15rem; color: ${C.gold}; margin: 0 0 8px; }
        .copy h2 { font-family: 'Cinzel', serif; font-weight: 500; font-size: clamp(1.4rem, 2.6vw, 1.9rem); letter-spacing: .06em; margin: 0 0 16px; }
        .copy p { font-size: .92rem; line-height: 1.9; margin: 0; opacity: .88; }
        .traveler { position: absolute; left: 0; top: 0; width: 120px; height: 120px; border-radius: 50%; border: 3px solid ${C.gold}; outline: 1px solid ${C.gold}; outline-offset: 5px; overflow: hidden; z-index: 3; box-shadow: 0 12px 30px rgba(0,0,0,.5); will-change: transform; }
        .traveler img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .foot { background: ${C.wine}; background-image: ${tile('rgba(240,170,185,.2)')}; text-align: center; padding: 90px 24px; }
        .foot h3 { font-family: 'Cinzel', serif; font-weight: 500; color: ${C.gold}; font-size: 1.6rem; margin: 0 0 8px; letter-spacing: .06em; }
        .foot p { margin: 0 0 24px; opacity: .8; }
        .foot a { display: inline-block; background: #a8334f; color: ${C.cream}; border: 1px solid ${C.gold}; padding: 12px 34px; border-radius: 6px; text-decoration: none; letter-spacing: .08em; }
        .foot a:focus-visible { outline: 2px solid ${C.gold}; outline-offset: 4px; }
        @media (max-width: 760px) {
          .inner { grid-template-columns: 1fr; gap: 32px; }
          .item.right .frame { order: initial; }
          .copy { padding: 26px 22px; }
          .traveler { width: 80px; height: 80px; }
        }
        @media (prefers-reduced-motion: reduce) { .traveler { display: none; } }
      `}</style>

      <header className="hero">
        <Pillar id="gl" />
        <div className="panel">
          <svg viewBox="0 0 300 420" aria-hidden="true">
            <path d={ARCH} fill={C.deep} stroke={C.gold} strokeWidth="2" />
            <path d={ARCH} fill="none" stroke={C.gold} strokeWidth="1" strokeOpacity=".5" transform="translate(150 220) scale(.94) translate(-150 -220)" />
          </svg>
          <div className="panel-text">
            <small>{HERO.intro}</small>
            <h1>{HERO.title}</h1>
            <em>{HERO.sub}</em>
            <span className="d">{HERO.date}</span>
          </div>
        </div>
        <Pillar id="gr" />
      </header>

      <div className="wrap" ref={wrapRef}>
        <svg className="path" ref={svgRef} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="fade" ref={gradRef} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1000">
              <stop offset="0" stopColor={C.gold} stopOpacity="0" />
              <stop offset=".2" stopColor={C.gold} stopOpacity=".95" />
              <stop offset=".8" stopColor={C.gold} stopOpacity=".95" />
              <stop offset="1" stopColor={C.gold} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path ref={baseRef} fill="none" stroke="url(#fade)" strokeWidth="2" strokeDasharray="4 10" opacity=".45" />
          <path ref={drawRef} fill="none" stroke="url(#fade)" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <div className="traveler" ref={travelerRef}><img src={TRAVELER_IMAGE} alt="" /></div>

        {FRAMES.map((f, i) => (
          <section key={i} className={`item ${bands[i]} ${i % 2 === 1 ? 'right' : 'left'}`}>
            <div className="inner">
              <div className="frame">
                <ArchFrame image={f.image} id={i} frameRef={(el) => (frameRefs.current[i] = el)} />
              </div>
              <div className="copy">
                <p className="date">{f.date}</p>
                <h2>{f.title}</h2>
                <p>{f.text}</p>
              </div>
            </div>
          </section>
        ))}
      </div>

      <footer className="foot">
        <h3>Reserve your seat</h3>
        <p>We would be honoured to have you with us.</p>
        <a href="#rsvp">RSVP</a>
      </footer>
    </main>
  );
}