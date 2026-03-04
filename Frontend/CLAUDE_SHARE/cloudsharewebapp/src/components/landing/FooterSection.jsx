const FooterSection = () => (
  <footer style={{
    padding: "24px 32px",
    background: "var(--bg-base)",
    borderTop: "1px solid var(--border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    transition: "background 0.35s ease",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{
        width: 26, height: 26, borderRadius: 7,
        background: "var(--brand)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M18 10h-1.26A8 8 0 109 20h9a5 5 0 000-10z" fill="white"/>
        </svg>
      </div>
      <span style={{ fontSize: 14, fontWeight: 600, color: "var(--tx-2)", fontFamily: "'Outfit', sans-serif" }}>
        CloudShare
      </span>
    </div>
    <p style={{ fontSize: 12, color: "var(--tx-3)" }}>
      © {new Date().getFullYear()} CloudShare. All rights reserved.
    </p>
    <div style={{ display: "flex", gap: 24 }}>
      {["Privacy", "Terms", "Contact"].map((l) => (
        <a key={l} href="#" style={{
          fontSize: 12, color: "var(--tx-3)",
          textDecoration: "none", transition: "color 0.2s ease",
        }}
        onMouseEnter={e => e.target.style.color = "var(--tx-1)"}
        onMouseLeave={e => e.target.style.color = "var(--tx-3)"}
        >{l}</a>
      ))}
    </div>
  </footer>
);

export default FooterSection;