const CTASection = ({ openSignUp }) => (
  <section style={{
    padding: "100px 24px",
    background: "var(--tx-1)",
    transition: "background 0.35s ease",
    textAlign: "center",
  }}>
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <h2 style={{
        fontSize: "clamp(28px, 5vw, 44px)", fontWeight: 800,
        letterSpacing: "-1px", marginBottom: 16,
        color: "var(--bg-surface)",
        fontFamily: "'Outfit', sans-serif",
      }}>
        Ready to start sharing?
      </h2>
      <p style={{
        fontSize: 16, color: "var(--tx-2)", lineHeight: 1.7,
        marginBottom: 36, maxWidth: 380, margin: "0 auto 36px",
      }}>
        Join thousands who trust CloudShare for fast, secure file management.
      </p>
      <button onClick={openSignUp} className="btn-brand" style={{ padding: "14px 40px", fontSize: 15, borderRadius: 14 }}>
        Create your free account
      </button>
      <p style={{ marginTop: 16, fontSize: 12, color: "var(--tx-3)" }}>
        No credit card required
      </p>
    </div>
  </section>
);

export default CTASection;