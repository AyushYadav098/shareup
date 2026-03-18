import { Link } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import './Landing.css';

function Particles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.5 + 0.3, a: Math.random(), speed: Math.random() * 0.003 + 0.001,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.a += p.speed;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,168,76,${0.15 + 0.25 * Math.abs(Math.sin(p.a))})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={canvasRef} className="landing-particles" />;
}

export default function Landing() {
  return (
    <div className="landing">
      <Particles />
      <div className="glow glow-tl" /><div className="glow glow-br" />
      <main className="landing-hero">
        <div className="landing-logo-wrap">
          <div className="logo-ring">
            <svg viewBox="0 0 100 100" className="logo-svg">
              <defs>
                <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#E8C96A" /><stop offset="100%" stopColor="#8B6914" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#g)" strokeWidth="1.5" />
              <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="url(#g)" strokeWidth="1" opacity="0.6" />
              <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="url(#g)" strokeWidth="1" opacity="0.6" transform="rotate(60 50 50)" />
              <ellipse cx="50" cy="50" rx="44" ry="20" fill="none" stroke="url(#g)" strokeWidth="1" opacity="0.6" transform="rotate(120 50 50)" />
              <path d="M28 52 C32 46 40 44 46 48 L54 52 C60 56 68 54 72 48" fill="none" stroke="url(#g)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="50" cy="50" r="4" fill="url(#g)" opacity="0.8" />
            </svg>
          </div>
        </div>
        <h1 className="landing-brand"><span className="brand-share">SHARE</span><span className="brand-up">UP</span></h1>
        <p className="landing-tagline"><span className="tq">"</span>A&nbsp;&nbsp;C O V A L E N T&nbsp;&nbsp;B O N D<span className="tq">"</span></p>
        <div className="landing-divider"><span className="dl" /><span className="dd" /><span className="dl" /></div>
        <p className="landing-quote">Your college community's unified space to share resources,<br />services, and skills — built on trust, powered by bonds.</p>
        <div className="landing-pills">
          {['📚 Share Notes','🔧 Offer Services','🤝 Find Help','🏠 Hostel Network'].map(p => <span key={p} className="pill">{p}</span>)}
        </div>
        <Link to="/register" className="landing-cta">
          <span>GET STARTED</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </Link>
        <p className="landing-signin">Already a member? <Link to="/login">Sign In</Link></p>
      </main>
      <footer className="landing-footer"><span>Share Up - Team Gambit © 2026</span><span className="footer-dot">·</span><span>A Covalent Bond</span></footer>
    </div>
  );
}