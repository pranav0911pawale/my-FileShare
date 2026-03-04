import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { SIDE_MENU_DATA } from "../assets/data";
import { useTheme } from "../context/ThemeContext";

const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);
const MoonIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);

const SideMenu = ({ activeMenu }) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { isDark, toggleTheme } = useTheme();

  return (
    <aside style={{
      width: 220,
      height: "calc(100vh - 60px)",
      background: "var(--bg-surface)",
      borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column",
      position: "sticky", top: 60,
      flexShrink: 0,
      transition: "background 0.35s ease",
    }}>
      {/* User info */}
      <div style={{ padding: "16px 14px 12px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {user?.imageUrl
            ? <img src={user.imageUrl} alt="" style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border)", flexShrink: 0 }}/>
            : <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
          }
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.firstName || "User"} {user?.lastName || ""}
            </p>
            <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.primaryEmailAddress?.emailAddress || ""}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "10px", overflowY: "auto" }}>
        {SIDE_MENU_DATA.map(item => {
          const isActive = activeMenu === item.label;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderRadius: 10, marginBottom: 2,
                fontSize: 13.5, fontWeight: isActive ? 600 : 500,
                color: isActive ? "var(--brand)" : "var(--tx-2)",
                background: isActive ? "var(--brand-bg)" : "transparent",
                border: "none", cursor: "pointer", width: "100%",
                textAlign: "left", fontFamily: "'Outfit', sans-serif",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = "var(--bg-muted)"; e.currentTarget.style.color = "var(--tx-1)"; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--tx-2)"; } }}
            >
              <item.icon size={15} style={{ flexShrink: 0 }} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Theme toggle at bottom */}
      <div style={{ padding: "12px 10px", borderTop: "1px solid var(--border)" }}>
        <button
          onClick={toggleTheme}
          style={{
            display: "flex", alignItems: "center", gap: 9,
            width: "100%", padding: "9px 12px", borderRadius: 10,
            border: "1px solid var(--border)", background: "var(--bg-muted)",
            color: "var(--tx-2)", fontSize: 13, fontWeight: 500,
            fontFamily: "'Outfit', sans-serif", cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "var(--brand-bg)"; e.currentTarget.style.color = "var(--brand)"; e.currentTarget.style.borderColor = "var(--brand)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-muted)"; e.currentTarget.style.color = "var(--tx-2)"; e.currentTarget.style.borderColor = "var(--border)"; }}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
          {isDark ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </aside>
  );
};

export default SideMenu;