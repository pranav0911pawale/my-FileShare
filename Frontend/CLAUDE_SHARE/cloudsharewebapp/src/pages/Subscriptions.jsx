import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";
import { useUserCredits } from "../context/UserCreditsContext";

const PLAN_FEATURES = {
  BASIC:   ["Upload up to 10 files", "Public & private sharing", "Basic file management", "Standard support"],
  PRO:     ["Upload up to 25 files", "Public & private sharing", "Advanced file management", "Priority support", "Download history"],
  PREMIUM: ["Upload up to 75 files", "All PRO features", "Advanced analytics", "Dedicated support", "API access", "Unlimited history"],
};

const Check = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
);

const Subscriptions = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState(null);
  const [activePlan, setActivePlan] = useState(null);
  const { getToken } = useAuth();
  const { credits, fetchCredits } = useUserCredits();

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      const res = await axios.get("http://localhost:8080/api/v1.0/payment/plans", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) setPlans(res.data);
    } catch (err) { toast.error(err.response?.data?.message || "Failed to load plans"); }
    finally { setLoading(false); }
  };

  const verifyPayment = async (data, token) => {
    try {
      const res = await axios.post("http://localhost:8080/api/v1.0/payment/verify", data, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) { toast.success(res.data.message); fetchCredits(); setActivePlan(data.plan); }
    } catch (err) { toast.error(err.response?.data?.message || "Verification failed"); }
  };

  const handlePurchase = async (plan) => {
    try {
      setPurchasing(plan.id);
      const token = await getToken();
      const orderRes = await axios.post("http://localhost:8080/api/v1.0/payment/create-order", { plan: plan.id }, { headers: { Authorization: `Bearer ${token}` } });
      const { orderId, amount, currency, keyId } = orderRes.data;
      if (!orderId) { toast.error("Failed to create order"); return; }
      if (!window.Razorpay) { toast.error("Payment gateway not loaded."); return; }
      const rzp = new window.Razorpay({
        key: keyId, amount: amount * 100, currency,
        name: "CloudShare", description: `${plan.name} — ${plan.credits} Credits`,
        order_id: orderId,
        handler: async (response) => await verifyPayment({
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
          plan: plan.id,
        }, token),
        theme: { color: "#5b5ef4" },
        modal: { ondismiss: () => { setPurchasing(null); toast.error("Payment cancelled"); } },
      });
      rzp.open();
    } catch (err) { toast.error(err.response?.data?.message || "Payment failed"); }
    finally { setPurchasing(null); }
  };

  useEffect(() => { fetchPlans(); }, []);

  return (
    <DashboardLayout activeMenu="Subscription">
      <div style={{ padding: 28, maxWidth: 960, margin: "0 auto" }}>

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif" }}>Subscription Plans</h1>
          <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>Purchase credits to upload and manage your files</p>
        </div>

        {/* Credits info bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          background: "var(--blue-bg)", border: "1px solid var(--border)",
          borderRadius: 14, padding: "14px 18px", marginBottom: 24,
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--blue-bg)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--blue)" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "var(--blue)" }}>
              Current Balance: <span>{credits} Credits</span>
            </p>
            <p style={{ fontSize: 12, color: "var(--tx-3)", marginTop: 2 }}>
              Each file upload costs 1 credit
            </p>
          </div>
        </div>

        {/* Success banner */}
        {activePlan && (
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            background: "var(--green-bg)", border: "1px solid var(--border)",
            borderRadius: 14, padding: "14px 18px", marginBottom: 24,
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--green)", flex: 1 }}>
              Payment successful — {activePlan} plan activated! Credits updated.
            </p>
            <button onClick={() => setActivePlan(null)} className="icon-btn" style={{ flexShrink: 0 }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
            {[1,2,3].map(i => (
              <div key={i} className="card" style={{ padding: 28 }}>
                <div className="skeleton" style={{ height: 18, width: "40%", marginBottom: 12 }}/>
                <div className="skeleton" style={{ height: 32, width: "50%", marginBottom: 20 }}/>
                {[1,2,3].map(j => <div key={j} className="skeleton" style={{ height: 12, marginBottom: 8 }}/>)}
                <div className="skeleton" style={{ height: 42, borderRadius: 10, marginTop: 24 }}/>
              </div>
            ))}
          </div>
        )}

        {/* Plans */}
        {!loading && plans.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
            {plans.map((plan) => {
              const isPro = plan.id === "PRO";
              const features = PLAN_FEATURES[plan.id] || [];
              const isBuying = purchasing === plan.id;

              return (
                <div key={plan.id}
                  style={{
                    borderRadius: 20, overflow: "hidden",
                    position: "relative",
                    background: isPro ? "var(--tx-1)" : "var(--bg-surface)",
                    border: isPro ? "none" : "1px solid var(--border)",
                    boxShadow: isPro ? "var(--shadow-lg)" : "var(--shadow-sm)",
                    display: "flex", flexDirection: "column",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = isPro ? "0 20px 60px rgba(0,0,0,0.3)" : "var(--shadow-md)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = isPro ? "var(--shadow-lg)" : "var(--shadow-sm)"; }}
                >
                  {isPro && (
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "var(--brand)" }}/>
                  )}
                  {isPro && (
                    <div style={{ position: "absolute", top: 16, right: 16 }}>
                      <span className="badge badge-brand" style={{ fontSize: 10, background: "var(--brand)", color: "white" }}>POPULAR</span>
                    </div>
                  )}

                  <div style={{ padding: "28px 24px", flex: 1 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, color: isPro ? "rgba(255,255,255,0.9)" : "var(--tx-1)" }}>{plan.name}</h3>
                    <p style={{ fontSize: 12, marginBottom: 20, color: isPro ? "rgba(255,255,255,0.3)" : "var(--tx-3)" }}>{plan.description}</p>
                    <p style={{ fontSize: 36, fontWeight: 800, letterSpacing: "-1px", marginBottom: 6, color: isPro ? "rgba(255,255,255,0.95)" : "var(--tx-1)", fontFamily: "'Outfit', sans-serif" }}>₹{plan.price}</p>
                    <p style={{ fontSize: 12, color: isPro ? "rgba(255,255,255,0.3)" : "var(--tx-3)", marginBottom: 24 }}>{plan.credits} credits</p>

                    <ul style={{ listStyle: "none" }}>
                      {features.map((f, i) => (
                        <li key={i} style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10, color: isPro ? "rgba(255,255,255,0.55)" : "var(--tx-2)", fontSize: 13 }}>
                          <span style={{ color: isPro ? "var(--brand)" : "var(--green)", flexShrink: 0 }}><Check/></span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ padding: "0 24px 24px" }}>
                    <button onClick={() => handlePurchase(plan)} disabled={isBuying}
                      className={isPro ? "btn-brand" : "btn-ghost"}
                      style={{
                        width: "100%", padding: "13px", fontSize: 14, borderRadius: 12,
                        opacity: isBuying ? 0.7 : 1, cursor: isBuying ? "not-allowed" : "pointer",
                        background: isPro ? "var(--brand)" : undefined,
                      }}>
                      {isBuying ? "Processing..." : `Get ${plan.name}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && plans.length === 0 && (
          <div style={{ textAlign: "center", padding: "72px 24px", border: "2px dashed var(--border)", borderRadius: 20 }}>
            <p style={{ color: "var(--tx-3)", fontSize: 14, marginBottom: 16 }}>No plans available at the moment.</p>
            <button className="btn-brand" onClick={fetchPlans} style={{ padding: "10px 24px" }}>Retry</button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Subscriptions;