import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";

const getPlan = (p) => ({
  BASIC:   { badge: "badge-blue",  label: "Basic"   },
  PRO:     { badge: "badge-brand", label: "Pro"     },
  PREMIUM: { badge: "badge-amber", label: "Premium" },
}[p] || { badge: "badge-muted", label: p || "Unknown" });

const getStatus = (s) => ({
  SUCCESS: { badge: "badge-green", dot: "var(--green)", label: "Success" },
  PENDING: { badge: "badge-amber", dot: "var(--amber)", label: "Pending" },
  FAILED:  { badge: "badge-red",   dot: "var(--red)",   label: "Failed"  },
}[s] || { badge: "badge-muted", dot: "var(--tx-3)", label: s || "Unknown" });

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtTime = (d) => d ? new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "";

const Transactions = () => {
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(false);
  const { getToken } = useAuth();

  const fetchTxns = async () => {
    try {
      setLoading(true); setTxns([]);
      const token = await getToken();
      const res = await axios.get("http://localhost:8080/api/v1.0/user/payments", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) setTxns(res.data);
    } catch (err) { toast.error(err.response?.data?.message || "Failed to load"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTxns(); }, []);

  return (
    <DashboardLayout activeMenu="Transactions">
      <div style={{ padding: 28 }}>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif", display: "flex", alignItems: "center", gap: 10 }}>
              Transactions
              {!loading && <span className="badge badge-brand">{txns.length}</span>}
            </h1>
            <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>Your complete payment history</p>
          </div>
          <button className="btn-ghost" onClick={fetchTxns} disabled={loading} style={{ padding: "9px 16px", fontSize: 13 }}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {/* Skeleton */}
        {loading && <div className="card" style={{ overflow: "hidden" }}>{[1,2,3,4].map(i => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid var(--border-light)" }}>
            <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 10, flexShrink: 0 }}/>
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 13, width: "25%", marginBottom: 7 }}/>
              <div className="skeleton" style={{ height: 11, width: "15%" }}/>
            </div>
            <div className="skeleton" style={{ height: 22, width: 55, borderRadius: 999 }}/>
            <div className="skeleton" style={{ height: 22, width: 65, borderRadius: 999 }}/>
          </div>
        ))}</div>}

        {/* Empty */}
        {!loading && txns.length === 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "72px 24px", border: "2px dashed var(--border)", borderRadius: 20, background: "var(--bg-surface)" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--tx-3)" strokeWidth="1.5"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "var(--tx-1)", marginBottom: 6 }}>No transactions yet</p>
            <p style={{ fontSize: 13, color: "var(--tx-3)" }}>Payment history will appear here after your first purchase</p>
          </div>
        )}

        {/* Table */}
        {!loading && txns.length > 0 && (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="t-table">
              <thead>
                <tr><th>Plan</th><th>Amount</th><th>Credits</th><th>Date</th><th>Order ID</th><th>Status</th></tr>
              </thead>
              <tbody>
                {txns.map((txn) => {
                  const plan = getPlan(txn.plan);
                  const status = getStatus(txn.status);
                  return (
                    <tr key={txn.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                          </div>
                          <div>
                            <span className={`badge ${plan.badge}`}>{plan.label}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--tx-1)" }}>₹{txn.amount}</p>
                        <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2 }}>{txn.currency}</p>
                      </td>
                      <td>
                        <span className="badge badge-brand">+{txn.creditsAdded}</span>
                      </td>
                      <td>
                        <p style={{ fontSize: 13, color: "var(--tx-1)" }}>{fmtDate(txn.createdAt)}</p>
                        <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2 }}>{fmtTime(txn.createdAt)}</p>
                      </td>
                      <td>
                        <span style={{
                          fontFamily: "'DM Mono', monospace",
                          fontSize: 11, color: "var(--tx-3)",
                          background: "var(--bg-muted)", padding: "4px 8px",
                          borderRadius: 6, display: "block",
                          maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {txn.razorpayOrderId || "N/A"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${status.badge}`}>
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: status.dot, flexShrink: 0 }}/>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Transactions;