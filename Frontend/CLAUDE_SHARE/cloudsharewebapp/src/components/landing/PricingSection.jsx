const Check = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const PricingSection = ({ pricingPlans = [], openSignUp }) => (
  <section id="pricing" style={{
    padding: "96px 24px",
    background: "var(--bg-surface)",
    transition: "background 0.35s ease",
    borderTop: "1px solid var(--border-light)",
  }}>
    <div style={{ maxWidth: 900, margin: "0 auto" }}>

      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <span style={{
          display: "inline-block", marginBottom: 12,
          fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase",
          color: "var(--brand)", background: "var(--brand-bg)",
          padding: "4px 12px", borderRadius: 999,
        }}>Pricing</span>
        <h2 style={{
          fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800,
          letterSpacing: "-0.8px", color: "var(--tx-1)", marginBottom: 12,
          fontFamily: "'Outfit', sans-serif",
        }}>Simple, transparent pricing</h2>
        <p style={{ fontSize: 16, color: "var(--tx-3)" }}>
          No hidden fees. Cancel anytime.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: 20,
      }}>
        {pricingPlans.map((plan, i) => {
          const isHighlighted = plan.highlighted;
          return (
            <div key={i} style={{
              borderRadius: 20,
              padding: "32px 28px",
              background: isHighlighted ? "var(--tx-1)" : "var(--bg-base)",
              border: isHighlighted ? "none" : "1px solid var(--border)",
              position: "relative",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              boxShadow: isHighlighted ? "var(--shadow-lg)" : "var(--shadow-sm)",
              display: "flex",
              flexDirection: "column",
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = isHighlighted ? "0 20px 60px rgba(0,0,0,0.25)" : "var(--shadow-md)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = isHighlighted ? "var(--shadow-lg)" : "var(--shadow-sm)"; }}
            >
              {isHighlighted && (
                <div style={{
                  position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
                  background: "var(--brand)", color: "white",
                  fontSize: 11, fontWeight: 700, padding: "4px 14px", borderRadius: 999,
                  letterSpacing: "0.05em",
                }}>POPULAR</div>
              )}

              <h3 style={{
                fontSize: 16, fontWeight: 700, marginBottom: 4,
                color: isHighlighted ? "rgba(255,255,255,0.95)" : "var(--tx-1)",
              }}>{plan.name}</h3>
              <p style={{
                fontSize: 12.5, marginBottom: 20,
                color: isHighlighted ? "rgba(255,255,255,0.35)" : "var(--tx-3)",
              }}>{plan.description}</p>
              <p style={{
                fontSize: 36, fontWeight: 800, marginBottom: 24, letterSpacing: "-1px",
                color: isHighlighted ? "rgba(255,255,255,0.95)" : "var(--tx-1)",
                fontFamily: "'Outfit', sans-serif",
              }}>{plan.price}</p>

              <ul style={{ listStyle: "none", marginBottom: 28, flex: 1 }}>
                {plan.features.map((f, fi) => (
                  <li key={fi} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    marginBottom: 10,
                    color: isHighlighted ? "rgba(255,255,255,0.55)" : "var(--tx-2)",
                  }}>
                    <span style={{ color: isHighlighted ? "var(--brand)" : "var(--green)", flexShrink: 0 }}>
                      <Check/>
                    </span>
                    <span style={{ fontSize: 13.5 }}>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={openSignUp}
                className={isHighlighted ? "btn-brand" : "btn-ghost"}
                style={{
                  padding: "12px", width: "100%", fontSize: 14, borderRadius: 12,
                  background: isHighlighted ? "var(--brand)" : undefined,
                }}
              >
                Get started
              </button>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default PricingSection;