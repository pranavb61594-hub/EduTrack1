import React, { useState, useEffect } from 'react';
import { useTheme } from './ThemeContext';
import ThemeToggle from './ThemeToggle.jsx';
import { font, body } from './theme';

const LandingPage = ({ onGoSignin, onGoSignup }) => {
  const { theme: C, isDark } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const g = C.btnPrimary;

  // ── shared style helpers ──
  const card = {
    background: 'rgba(15, 23, 42, 0.55)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: `1px solid rgba(255, 255, 255, 0.1)`,
    borderRadius: 16,
    padding: '1.75rem',
    transition: 'transform 0.2s, box-shadow 0.2s',
  };

  const pill = (bg, color) => ({
    display: 'inline-block', padding: '0.25rem 0.75rem',
    borderRadius: 20, fontSize: 11, fontWeight: 600,
    background: bg, color, letterSpacing: '0.04em',
  });

  const features = [
    { emoji: '🗓️', title: 'Attendance in Seconds', desc: 'Teachers mark full-class attendance with one tap. Students get instant visibility into their own records.' },
    { emoji: '📝', title: 'Assignment Lifecycle', desc: 'Create, distribute, submit and grade assignments — all tracked in one place with deadline reminders.' },
    { emoji: '🏆', title: 'Marks & Scorecards', desc: 'Enter exam scores once and let EduTrack generate per-student scorecards automatically.' },
    { emoji: '📉', title: 'Shortage Alerts', desc: 'Automatic warnings when a student\'s attendance dips below the required threshold.' },
    { emoji: '🔐', title: 'Three-role Security', desc: 'Separate, secure portals for students, teachers, and admins. Each role sees exactly what it needs — nothing more.' },
    { emoji: '📱', title: 'Works Everywhere', desc: 'Fully responsive interface that works on phones, tablets, and desktops without installing anything.' },
  ];

  const steps = [
    { n: '01', title: 'Create your account', desc: 'Sign up as a student or teacher in under a minute. Admins are set up by the institution.' },
    { n: '02', title: 'Join your courses', desc: 'Teachers set up courses; students enroll with a code.' },
    { n: '03', title: 'Track everything', desc: 'Attendance, marks, and assignments — all in one view.' },
  ];

  return (
    <div style={{ 
      backgroundImage: `url("https://images.unsplash.com/photo-1541963463532-d68292c34b19?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundAttachment: 'fixed',
      color: C.text, 
      fontFamily: body, 
      minHeight: '100vh', 
      overflowX: 'hidden',
      position: 'relative'
    }}>
      {/* Global dark overlay so text is readable everywhere */}
      <div style={{ position: 'absolute', inset: 0, backgroundColor: isDark ? 'rgba(8, 12, 23, 0.85)' : 'rgba(245, 243, 239, 0.85)', zIndex: 0 }}/>
      
      <div style={{ position: 'relative', zIndex: 1 }}>

      {/* ── Navbar ── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: scrolled ? C.surface : 'transparent',
        borderBottom: scrolled ? `1px solid ${C.border}` : '1px solid transparent',
        transition: 'all 0.3s', padding: '0.9rem 0',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontWeight: 700, fontSize: 18, color: C.btnText }}>E</div>
            <span style={{ fontFamily: font, fontSize: 20, fontWeight: 700, color: C.text }}>
              Edu<span style={{ color: C.teal }}>Track</span>
            </span>
          </div>
          {/* Nav items */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem' }}>
            <a href="#how" style={{ color: C.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>How it works</a>
            <a href="#features" style={{ color: C.textMuted, textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>Features</a>
            <ThemeToggle />
            <button onClick={onGoSignin} style={{ background: 'none', border: `1px solid ${C.border}`, color: C.text, padding: '0.5rem 1.2rem', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: body }}>
              Log in
            </button>
            <button onClick={onGoSignup} style={{ background: g, border: 'none', color: C.btnText, padding: '0.5rem 1.2rem', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: body }}>
              Sign up free
            </button>
          </div>
        </div>
      </nav>

      {/* ── Exact Match Hero (No Mastery Map) ── */}
      <div style={{ 
        position: 'relative', 
        padding: '6rem 2rem 3rem',
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center'
      }}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '2rem', margin: '0 auto', maxWidth: 1200, width: '100%', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
          
         {/* Center Content */}
         <div style={{ textAlign: 'center', maxWidth: 800 }}>

            <h1 style={{ fontFamily: font, fontSize: 'clamp(3rem, 6vw, 4.5rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '1.5rem', color: '#ffffff' }}>
              Academic records,<br/>finally under control.
            </h1>

            <p style={{ fontSize: '1.15rem', color: '#e2e8f0', lineHeight: 1.6, marginBottom: '2.5rem', fontFamily: body, maxWidth: 640, margin: '0 auto 2.5rem' }}>
              High-fidelity, end-to-end management for attendance, assignments, and secure academic data.
            </p>

            <button onClick={onGoSignup} style={{ 
              background: 'linear-gradient(to right, #d946ef, #06b6d4)', 
              border: 'none', color: '#fff', padding: '1rem 3.5rem', borderRadius: 30, fontSize: '1.05rem', fontWeight: 700, cursor: 'pointer', fontFamily: body, 
              boxShadow: '0 8px 32px rgba(217, 70, 239, 0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}>
              Get started
            </button>
         </div>

        </div>
      </div>

      {/* ── How it works ── */}
      <section id="how" style={{ padding: '5rem 2rem', background: 'transparent' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ ...pill(C.tealDim, C.teal), marginBottom: 16, display: 'inline-block' }}>Simple by design</span>
            <h2 style={{ fontFamily: font, fontSize: '2rem', fontWeight: 700, color: C.text, marginTop: 12 }}>Up and running in minutes</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px,1fr))', gap: '1.5rem' }}>
            {steps.map(step => (
              <div key={step.n} style={{ ...card, background: C.surface2, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div key={`${step.n}-${isDark}`} style={{ fontFamily: font, fontSize: '2rem', fontWeight: 700, background: g, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', display: 'inline-block', color: 'transparent' }}>{step.n}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: C.text, fontFamily: font }}>{step.title}</div>
                <div style={{ fontSize: '0.875rem', color: C.textMuted, lineHeight: 1.65 }}>{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" style={{ padding: '5rem 2rem', background: 'transparent' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ ...pill(C.goldDim, C.gold), marginBottom: 16, display: 'inline-block' }}>What's inside</span>
            <h2 style={{ fontFamily: font, fontSize: '2rem', fontWeight: 700, color: C.text, marginTop: 12 }}>
              Tools that actually save time
            </h2>
            <p style={{ color: C.textMuted, fontSize: '0.95rem', marginTop: 10, maxWidth: 480, margin: '10px auto 0' }}>
              Designed around how teachers and students actually work — not how software companies think they do.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: '1.25rem' }}>
            {features.map(f => (
              <div key={f.title} style={card}>
                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{f.emoji}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: C.text, fontFamily: font, marginBottom: '0.5rem' }}>{f.title}</div>
                <p style={{ fontSize: '0.875rem', color: C.textMuted, lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Role split ── */}
      <section style={{ padding: '5rem 2rem', background: 'transparent' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontFamily: font, fontSize: '2rem', fontWeight: 700, color: C.text }}>Three roles, one platform</h2>
            <p style={{ color: C.textMuted, fontSize: '0.95rem', marginTop: 10 }}>Each role gets a tailored experience built for their workflow.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: '1.5rem' }}>
            {/* Teacher */}
            <div style={{ ...card, borderTop: `3px solid ${C.gold}` }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📚</div>
              <div style={{ fontFamily: font, fontSize: '1.2rem', fontWeight: 700, color: C.teal, marginBottom: '0.75rem' }}>For Teachers</div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {['Mark attendance for entire classes at once','Create and grade assignments','Enter and update student marks','View per-student performance summaries'].map(item => (
                  <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: C.textMuted }}>
                    <span style={{ color: C.teal, marginTop: 1 }}>✓</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            {/* Student */}
            <div style={{ ...card, borderTop: `3px solid ${C.teal}` }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🎓</div>
              <div style={{ fontFamily: font, fontSize: '1.2rem', fontWeight: 700, color: C.teal, marginBottom: '0.75rem' }}>For Students</div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {['Check attendance across all subjects','View marks and grade history','Track pending and submitted assignments','Get alerts before attendance falls short'].map(item => (
                  <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: C.textMuted }}>
                    <span style={{ color: C.teal, marginTop: 1 }}>✓</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            {/* Admin */}
            <div style={{ ...card, borderTop: `3px solid ${C.purple}` }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🛡️</div>
              <div style={{ fontFamily: font, fontSize: '1.2rem', fontWeight: 700, color: C.purple, marginBottom: '0.75rem' }}>For Admins</div>
              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {['Manage all students and teachers','View and delete courses system-wide','Monitor platform usage at a glance','Full control over user accounts'].map(item => (
                  <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: C.textMuted }}>
                    <span style={{ color: C.purple, marginTop: 1 }}>✓</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: '5rem 2rem', background: 'transparent', textAlign: 'center' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2 style={{ fontFamily: font, fontSize: '2rem', fontWeight: 700, color: C.text, marginBottom: '1rem' }}>
            Your college, better organised.
          </h2>
          <p style={{ color: C.textMuted, fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2rem' }}>
            Stop chasing attendance sheets and scattered mark lists. EduTrack keeps everything in sync, automatically.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button onClick={onGoSignup} style={{ background: g, border: 'none', color: C.btnText, padding: '0.9rem 2rem', borderRadius: 10, fontSize: '1rem', fontWeight: 700, cursor: 'pointer', fontFamily: body }}>
              Create a free account →
            </button>
            <button onClick={onGoSignin} style={{ background: 'transparent', border: `1px solid ${C.border}`, color: C.text, padding: '0.9rem 2rem', borderRadius: 10, fontSize: '1rem', fontWeight: 600, cursor: 'pointer', fontFamily: body }}>
              Sign in
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: 'transparent', borderTop: `1px solid rgba(255,255,255,0.1)`, padding: '3rem 2rem 2rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '3rem', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '0.75rem' }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: g, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: font, fontWeight: 700, fontSize: 16, color: C.btnText }}>E</div>
              <span style={{ fontFamily: font, fontSize: 18, fontWeight: 700, color: C.text }}>Edu<span style={{ color: C.teal }}>Track</span></span>
            </div>
            <p style={{ fontSize: 13, color: C.textMuted, lineHeight: 1.7, maxWidth: 300 }}>
              A student-teacher-admin academic platform built with React and Spring Boot. Track attendance, marks, and assignments in one place.
            </p>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.textDim, letterSpacing: '0.08em', marginBottom: '1rem' }}>NAVIGATE</div>
            {[['How it works','#how'],['Features','#features']].map(([l,h]) => (
              <a key={l} href={h} style={{ display: 'block', fontSize: 13, color: C.textMuted, textDecoration: 'none', marginBottom: '0.6rem', fontWeight: 500 }}>{l}</a>
            ))}
            <button onClick={onGoSignin} style={{ display: 'block', fontSize: 13, color: C.textMuted, background: 'none', border: 'none', cursor: 'pointer', fontFamily: body, padding: 0, marginBottom: '0.6rem', fontWeight: 500 }}>Log in</button>
            <button onClick={onGoSignup} style={{ display: 'block', fontSize: 13, color: C.textMuted, background: 'none', border: 'none', cursor: 'pointer', fontFamily: body, padding: 0, fontWeight: 500 }}>Sign up</button>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.textDim, letterSpacing: '0.08em', marginBottom: '1rem' }}>ROLES</div>
            {['Teacher portal','Student portal','Admin portal'].map(l => (
              <div key={l} style={{ fontSize: 13, color: C.textMuted, marginBottom: '0.6rem', fontWeight: 500 }}>{l}</div>
            ))}
          </div>
        </div>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 12, color: C.textDim }}>© 2026 EduTrack. Academic management platform.</span>
          <span style={{ fontSize: 12, color: C.textDim }}>React · Spring Boot · MySQL</span>
        </div>
      </footer>

      </div>
    </div>
  );
};

export default LandingPage;
