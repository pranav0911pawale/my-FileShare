import { useState, useEffect } from "react";
import { useTheme } from "../../context/ThemeContext";

const DAILY_BG = [
  "linear-gradient(135deg, #080c18 0%, #1a1060 100%)",
  "linear-gradient(135deg, #0a0a0a 0%, #1e0a2e 100%)",
  "linear-gradient(135deg, #080c18 0%, #0a1e40 100%)",
  "linear-gradient(135deg, #0c0a10 0%, #1a0a30 100%)",
  "linear-gradient(135deg, #080c18 0%, #0d1f0d 100%)",
  "linear-gradient(135deg, #0d0a00 0%, #1e1200 100%)",
  "linear-gradient(135deg, #08100c 0%, #0a1e18 100%)",
];

const SunIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);
const MoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const HeroSection = ({ openSignIn, openSignUp }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { isDark, toggleTheme } = useTheme();
  const bg = DAILY_BG[new Date().getDay()];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); };
  }, []);

  const txColor = scrolled ? "var(--tx-1)" : "rgba(255,255,255,0.9)";
  const txMuted = scrolled ? "var(--tx-3)" : "rgba(255,255,255,0.45)";

  // ── Nav styles
  const navStyle = {
    position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
    height: 64,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 32px",
    transition: "all 0.4s ease",
    background: scrolled ? "var(--bg-surface)" : "transparent",
    borderBottom: scrolled ? "1px solid var(--border)" : "1px solid transparent",
    boxShadow: scrolled ? "var(--shadow-sm)" : "none",
    backdropFilter: scrolled ? "blur(16px)" : "none",
  };

  const navLinkStyle = {
    padding: "7px 14px", borderRadius: 8,
    fontSize: 14, fontWeight: 500,
    color: txMuted, textDecoration: "none",
    transition: "color 0.2s ease",
    cursor: "pointer", background: "none", border: "none",
  };

  const logoIconStyle = {
    width: 30, height: 30, borderRadius: 8,
    background: scrolled ? "var(--brand)" : "rgba(255,255,255,0.15)",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0, transition: "background 0.3s ease",
  };

  return (
    <>
      {/* ─── NAVBAR ────────────────────────────── */}
      <nav style={navStyle}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={logoIconStyle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" fill="white"/>
            </svg>
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.3px", color: txColor, fontFamily: "'Outfit', sans-serif" }}>
            CloudShare
          </span>
        </div>

        {/* Desktop nav links — hidden on mobile */}
        {!isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {[["Features", "#features"], ["Pricing", "#pricing"], ["Testimonials", "#testimonials"]].map(([label, href]) => (
              <a key={label} href={href} style={{ ...navLinkStyle }}
                onMouseEnter={e => e.target.style.color = txColor}
                onMouseLeave={e => e.target.style.color = txMuted}
              >{label}</a>
            ))}
          </div>
        )}

        {/* Desktop right CTAs — hidden on mobile */}
        {!isMobile ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={toggleTheme} style={{
              width: 36, height: 36, borderRadius: 8,
              border: scrolled ? "1px solid var(--border)" : "1px solid rgba(255,255,255,0.15)",
              background: scrolled ? "var(--bg-muted)" : "rgba(255,255,255,0.08)",
              color: txColor, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s ease",
            }}>
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>
            <button onClick={openSignIn} style={{
              padding: "8px 16px", borderRadius: 8, border: "none",
              background: "transparent", fontSize: 14, fontWeight: 500,
              color: txColor, cursor: "pointer", fontFamily: "'Outfit', sans-serif",
            }}>Sign in</button>
            <button onClick={openSignUp} style={{
              padding: "9px 20px", borderRadius: 10,
              background: scrolled ? "var(--brand)" : "rgba(255,255,255,0.95)",
              color: scrolled ? "white" : "#111",
              border: "none", fontSize: 14, fontWeight: 700,
              cursor: "pointer", transition: "all 0.2s ease",
              boxShadow: scrolled ? "var(--shadow-brand)" : "none",
              fontFamily: "'Outfit', sans-serif",
            }}>Get started</button>
          </div>
        ) : (
          /* Mobile hamburger */
          <button onClick={() => setMenuOpen(p => !p)} style={{
            background: "none", border: "none", cursor: "pointer",
            color: txColor, padding: 6, display: "flex", alignItems: "center",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></>
              }
            </svg>
          </button>
        )}
      </nav>

      {/* Mobile dropdown menu */}
      {menuOpen && isMobile && (
        <div style={{
          position: "fixed", top: 64, left: 0, right: 0, zIndex: 49,
          background: "var(--bg-surface)", borderBottom: "1px solid var(--border)",
          padding: "12px 24px 20px", boxShadow: "var(--shadow-lg)",
        }}>
          {[["Features", "#features"], ["Pricing", "#pricing"], ["Testimonials", "#testimonials"]].map(([label, href]) => (
            <a key={label} href={href} onClick={() => setMenuOpen(false)} style={{
              display: "block", padding: "12px 0",
              fontSize: 15, fontWeight: 500, color: "var(--tx-2)",
              textDecoration: "none", borderBottom: "1px solid var(--border-light)",
            }}>{label}</a>
          ))}
          <div style={{ paddingTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={() => { openSignIn(); setMenuOpen(false); }} style={{
              padding: "12px", borderRadius: 12, fontSize: 14, fontWeight: 600,
              background: "var(--bg-muted)", color: "var(--tx-1)",
              border: "1px solid var(--border)", cursor: "pointer", fontFamily: "'Outfit', sans-serif",
            }}>Sign in</button>
            <button onClick={() => { openSignUp(); setMenuOpen(false); }} style={{
              padding: "12px", borderRadius: 12, fontSize: 14, fontWeight: 700,
              background: "var(--brand)", color: "white",
              border: "none", cursor: "pointer", fontFamily: "'Outfit', sans-serif",
            }}>Get started free</button>
          </div>
        </div>
      )}

      {/* ─── HERO SECTION ──────────────────────── */}
      <section style={{
        minHeight: "100vh", background: bg,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden",
        padding: "80px 24px 40px",
      }}>
        {/* Dot grid overlay */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.04,
          backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "32px 32px", pointerEvents: "none",
        }}/>

        {/* Glow orb */}
        <div style={{
          position: "absolute", top: "40%", left: "50%",
          transform: "translate(-50%,-50%)",
          width: 700, height: 700, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(91,94,244,0.12) 0%, transparent 70%)",
          pointerEvents: "none",
        }}/>

        {/* Content */}
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 680, width: "100%" }}>

          {/* Pill badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            marginBottom: 36, padding: "6px 16px", borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.1)",
            background: "rgba(255,255,255,0.05)",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34d399", flexShrink: 0 }}/>
            <span style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.45)", letterSpacing: "0.06em" }}>
              SECURE · FAST · SIMPLE
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontSize: isMobile ? 44 : 76,
            fontWeight: 800, lineHeight: 1.05, letterSpacing: "-2px",
            marginBottom: 20, color: "rgba(255,255,255,0.93)",
            fontFamily: "'Outfit', sans-serif",
          }}>
            Share files.<br/>
            <span style={{ color: "rgba(255,255,255,0.22)" }}>Not complexity.</span>
          </h1>

          {/* Sub */}
          <p style={{
            fontSize: isMobile ? 15 : 17, lineHeight: 1.75,
            color: "rgba(255,255,255,0.38)",
            maxWidth: 460, margin: "0 auto 44px",
          }}>
            Upload, manage, and share files securely.<br/>
            Built for teams who need speed without chaos.
          </p>

          {/* CTAs */}
          <div style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            alignItems: "center", justifyContent: "center", gap: 12,
          }}>
            <button onClick={openSignUp} style={{
              padding: "15px 36px", borderRadius: 14,
              background: "rgba(255,255,255,0.96)", color: "#111",
              border: "none", fontSize: 15, fontWeight: 700,
              cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
              transition: "all 0.2s ease",
              width: isMobile ? "100%" : "auto",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 28px 60px rgba(0,0,0,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,0,0,0.35)"; }}
            >
              Start for free — it's fast
            </button>
            <button onClick={openSignIn} style={{
              padding: "15px 36px", borderRadius: 14,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.65)", fontSize: 15, fontWeight: 600,
              cursor: "pointer", fontFamily: "'Outfit', sans-serif",
              transition: "all 0.2s ease",
              width: isMobile ? "100%" : "auto",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(255,255,255,0.9)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.color = "rgba(255,255,255,0.65)"; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              Sign in
            </button>
          </div>

          <p style={{ marginTop: 24, fontSize: 12, color: "rgba(255,255,255,0.18)" }}>
            No credit card required · Free credits on signup
          </p>
        </div>

        {/* Scroll hint */}
        <div style={{
          position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
          opacity: 0.2, animation: "float 2s ease-in-out infinite",
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </section>
    </>
  );
};

export default HeroSection;