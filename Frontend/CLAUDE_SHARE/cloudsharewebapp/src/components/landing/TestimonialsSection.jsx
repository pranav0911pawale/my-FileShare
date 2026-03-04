const Star = ({ filled }) => (
  <svg width="13" height="13" viewBox="0 0 24 24"
    fill={filled ? "var(--amber)" : "var(--border)"}
    stroke={filled ? "var(--amber)" : "var(--border)"}
    strokeWidth="1">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const TestimonialsSection = ({ testimonials = [] }) => (
  <section id="testimonials" style={{
    padding: "96px 24px",
    background: "var(--bg-base)",
    transition: "background 0.35s ease",
    borderTop: "1px solid var(--border-light)",
  }}>
    <div style={{ maxWidth: 1080, margin: "0 auto" }}>

      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <span style={{
          display: "inline-block", marginBottom: 12,
          fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase",
          color: "var(--brand)", background: "var(--brand-bg)",
          padding: "4px 12px", borderRadius: 999,
        }}>Testimonials</span>
        <h2 style={{
          fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800,
          letterSpacing: "-0.8px", color: "var(--tx-1)",
          fontFamily: "'Outfit', sans-serif",
        }}>Trusted by developers</h2>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 16,
      }}>
        {testimonials.slice(0, 3).map((t, i) => (
          <div key={i} className="card" style={{ padding: 24 }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = "var(--shadow-md)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = "var(--shadow-sm)"; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
              {[...Array(5)].map((_, si) => <Star key={si} filled={si < t.rating}/>)}
            </div>
            <p style={{
              fontSize: 14, color: "var(--tx-2)", lineHeight: 1.75,
              marginBottom: 20, fontStyle: "italic",
            }}>"{t.message}"</p>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <img src={t.image} alt={t.name}
                style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", border: "2px solid var(--border)" }}
              />
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)" }}>{t.name}</p>
                <p style={{ fontSize: 11.5, color: "var(--tx-3)" }}>{t.role}, {t.company}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export { TestimonialsSection };
export default TestimonialsSection;