import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { UserButton, SignedIn } from "@clerk/clerk-react";
import { useTheme } from "../context/ThemeContext";
import { useUserCredits } from "../context/UserCreditsContext";
import { SIDE_MENU_DATA } from "../assets/data";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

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

// Mobile drawer with nav items
const MobileDrawer = ({ activeMenu, onClose }) => {
  const navigate = useNavigate();
  const { user } = useUser();
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", top: 60, left: 0, right: 0, bottom: 0,
        background: "rgba(0,0,0,0.45)", zIndex: 30,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 240, height: "100%",
          background: "var(--bg-surface)",
          borderRight: "1px solid var(--border)",
          padding: "16px 12px",
          overflowY: "auto",
        }}
      >
        {user && (
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 10px 14px",
            borderBottom: "1px solid var(--border)",
            marginBottom: 8,
          }}>
            {user.imageUrl
              ? <img src={user.imageUrl} style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover" }} alt="" />
              : <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
            }
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)" }}>{user.firstName} {user.lastName}</p>
              <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 1 }}>{user.primaryEmailAddress?.emailAddress}</p>
            </div>
          </div>
        )}
        {SIDE_MENU_DATA.map(item => (
          <button
            key={item.id}
            onClick={() => { navigate(item.path); onClose(); }}
            style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10,
              fontSize: 13.5, fontWeight: activeMenu === item.label ? 600 : 500,
              color: activeMenu === item.label ? "var(--brand)" : "var(--tx-2)",
              background: activeMenu === item.label ? "var(--brand-bg)" : "transparent",
              border: "none", cursor: "pointer", width: "100%",
              textAlign: "left", marginBottom: 2,
              fontFamily: "'Outfit', sans-serif",
              transition: "all 0.15s ease",
            }}
          >
            <item.icon size={15} />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const Navbar = ({ activeMenu }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const { isDark, toggleTheme } = useTheme();
  const { credits } = useUserCredits();

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  return (
    <>
      <div style={{
        height: 60,
        background: "var(--bg-surface)",
        borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 20px",
        position: "sticky", top: 0, zIndex: 40,
        boxShadow: "var(--shadow-sm)",
        transition: "background 0.35s ease",
      }}>
        {/* Left */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {isMobile && (
            <button onClick={() => setDrawerOpen(p => !p)} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--tx-2)", padding: 6, borderRadius: 8,
              display: "flex", alignItems: "center",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {drawerOpen
                  ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                  : <><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></>
                }
              </svg>
            </button>
          )}
          <Link to="/dashboard" style={{ display: "flex", alignItems: "center", gap: 9, textDecoration: "none" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "var(--brand)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" fill="white"/>
              </svg>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "var(--tx-1)", fontFamily: "'Outfit', sans-serif", letterSpacing: "-0.2px" }}>
              CloudShare
            </span>
          </Link>
        </div>

        {/* Right */}
        <SignedIn>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link to="/subscriptions" style={{
              display: "flex", alignItems: "center", gap: 6,
              background: "var(--brand-bg)", color: "var(--brand)",
              padding: "5px 12px", borderRadius: 999,
              fontSize: 12, fontWeight: 700, textDecoration: "none",
              fontFamily: "'Outfit', sans-serif",
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              {credits} Credits
            </Link>

            <button onClick={toggleTheme} style={{
              width: 34, height: 34, borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--bg-muted)", color: "var(--tx-2)",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--brand-bg)"; e.currentTarget.style.color = "var(--brand)"; e.currentTarget.style.borderColor = "var(--brand)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-muted)"; e.currentTarget.style.color = "var(--tx-2)"; e.currentTarget.style.borderColor = "var(--border)"; }}
            title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            <UserButton afterSignOutUrl="/" />
          </div>
        </SignedIn>
      </div>

      {/* Mobile drawer */}
      {drawerOpen && isMobile && (
        <MobileDrawer activeMenu={activeMenu} onClose={() => setDrawerOpen(false)} />
      )}
    </>
  );
};

export default Navbar;