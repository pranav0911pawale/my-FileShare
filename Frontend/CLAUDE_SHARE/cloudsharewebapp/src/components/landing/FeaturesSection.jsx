import { ArrowUpCircle, Shield, Share2, CreditCard, FolderKanban, Receipt } from "lucide-react";

const ICON_MAP = { ArrowUpCircle, Shield, Share2, CreditCard, FolderKanban, Receipt };

const FeaturesSection = ({ features = [] }) => (
  <section id="features" style={{ padding: "96px 24px", background: "var(--bg-base)", transition: "background 0.35s ease" }}>
    <div style={{ maxWidth: 1080, margin: "0 auto" }}>

      <div style={{ textAlign: "center", marginBottom: 64 }}>
        <span style={{
          display: "inline-block", marginBottom: 12,
          fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase",
          color: "var(--brand)", background: "var(--brand-bg)",
          padding: "4px 12px", borderRadius: 999,
        }}>Features</span>
        <h2 style={{
          fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800,
          letterSpacing: "-0.8px", color: "var(--tx-1)", marginBottom: 12,
          fontFamily: "'Outfit', sans-serif",
        }}>Everything you need to share files</h2>
        <p style={{ fontSize: 16, color: "var(--tx-3)", maxWidth: 420, margin: "0 auto", lineHeight: 1.7 }}>
          Built for individuals and teams who value security, simplicity, and speed.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 16,
      }}>
        {features.map((feature, i) => {
          const Icon = ICON_MAP[feature.iconName] || CreditCard;
          return (
            <div key={i} className="card" style={{ padding: 24, cursor: "default" }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = "var(--shadow-md)";
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.borderColor = "var(--brand-bg)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: "var(--brand-bg)",
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: 16,
              }}>
                <Icon size={18} color="var(--brand)" strokeWidth={2} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--tx-1)", marginBottom: 6 }}>
                {feature.title}
              </h3>
              <p style={{ fontSize: 13.5, color: "var(--tx-3)", lineHeight: 1.7 }}>
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  </section>
);

export default FeaturesSection;