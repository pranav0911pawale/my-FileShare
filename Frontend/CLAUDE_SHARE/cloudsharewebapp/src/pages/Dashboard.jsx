import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";
import { useUserCredits } from "../context/UserCreditsContext";

// ── Shared SVG file icon ─────────────────────────────────
const FileIcon = ({ type }) => {
  const p = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "var(--brand)", strokeWidth: "1.5" };
  if (type?.startsWith("image/")) return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
  if (type?.startsWith("video/")) return <svg {...p}><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>;
  if (type === "application/pdf") return <svg {...p} stroke="var(--red)"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>;
  return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
};

const fmtSize = (s) => { if (!s) return "0 B"; if (s < 1024) return `${s} B`; if (s < 1048576) return `${(s / 1024).toFixed(1)} KB`; return `${(s / 1048576).toFixed(1)} MB`; };
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";

// ── Stat Card ─────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon, loading }) => (
  <div className="card" style={{ padding: "20px 22px" }}>
    {loading ? (
      <>
        <div className="skeleton" style={{ height: 28, width: 60, marginBottom: 8 }}/>
        <div className="skeleton" style={{ height: 12, width: 80 }}/>
      </>
    ) : (
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: 26, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.5px", fontFamily: "'Outfit', sans-serif" }}>{value}</p>
          <p style={{ fontSize: 12, color: "var(--tx-3)", marginTop: 4 }}>{label}</p>
          {sub && <p style={{ fontSize: 11, marginTop: 4, fontWeight: 600, color: sub.color }}>{sub.text}</p>}
        </div>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icon}
        </div>
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const [recentFiles, setRecentFiles] = useState([]);
  const [publicCount, setPublicCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { getToken } = useAuth();
  const { credits, fetchCredits } = useUserCredits();
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      if (!token) return;
      const [myRes, pubRes] = await Promise.all([
        axios.get("http://localhost:8080/api/v1.0/files/my", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:8080/api/v1.0/files/public", { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (myRes.status === 200) setRecentFiles(myRes.data.slice(0, 5));
      if (pubRes.status === 200) setPublicCount(pubRes.data.length);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const uploadFiles = async (files) => {
    if (files.length > credits) { toast.error(`Need ${files.length} credits. You have ${credits}.`); return; }
    try {
      setUploading(true);
      const token = await getToken();
      const fd = new FormData();
      files.forEach((f) => fd.append("files", f));
      const res = await axios.post("http://localhost:8080/api/v1.0/files/upload", fd, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 201) { toast.success(`${files.length} file(s) uploaded!`); fetchCredits(); fetchData(); }
    } catch (err) { toast.error(err.response?.data?.message || "Upload failed"); }
    finally { setUploading(false); }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const token = await getToken();
      const res = await axios.get(`http://localhost:8080/api/v1.0/files/${fileId}/download`, { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a"); a.href = url; a.download = fileName; a.click();
      URL.revokeObjectURL(url); toast.success("Downloaded!");
    } catch { toast.error("Download failed"); }
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm("Delete this file?")) return;
    try {
      const token = await getToken();
      await axios.delete(`http://localhost:8080/api/v1.0/files/${fileId}`, { headers: { Authorization: `Bearer ${token}` } });
      setRecentFiles((p) => p.filter((f) => f.id !== fileId));
      toast.success("Deleted");
    } catch { toast.error("Delete failed"); }
  };

  const totalStorage = recentFiles.reduce((a, f) => a + (f.size || 0), 0);

  const statIcons = [
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/></svg>,
  ];

  useEffect(() => { fetchData(); }, []);

  const quickActions = [
    { label: "Upload", sub: "Add new files", path: "/upload" },
    { label: "My Files", sub: "Manage all files", path: "/my-files" },
    { label: "Public", sub: "Browse shared", path: "/public-files" },
    { label: "Credits", sub: "Buy more credits", path: "/subscriptions" },
  ];

  return (
    <DashboardLayout activeMenu="Dashboard">
      <div style={{ padding: 28, maxWidth: 1100, margin: "0 auto" }}>

        {/* Page header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif" }}>
            Dashboard
          </h1>
          <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>
            Welcome back — here's your storage overview
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
          <StatCard label="My Files"     value={recentFiles.length} icon={statIcons[0]} loading={loading}/>
          <StatCard label="Credits Left" value={credits} icon={statIcons[1]} loading={false}
            sub={credits > 5 ? { text: "Sufficient", color: "var(--green)" } : { text: "Running low", color: "var(--red)" }}/>
          <StatCard label="Storage Used" value={fmtSize(totalStorage)} icon={statIcons[2]} loading={loading}/>
          <StatCard label="Public Files" value={publicCount} icon={statIcons[3]} loading={loading}/>
        </div>

        {/* Main grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 18, marginBottom: 18 }} className="lg:grid-cols-[1fr_2fr] grid-cols-1">

          {/* Upload card */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "var(--tx-1)" }}>Quick Upload</h3>
              <span style={{ fontSize: 11, color: "var(--tx-3)" }}>{credits} credits left</span>
            </div>

            <div
              onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={async e => { e.preventDefault(); setIsDragging(false); await uploadFiles(Array.from(e.dataTransfer.files)); }}
              onClick={() => document.getElementById("dash-inp").click()}
              style={{
                border: `2px dashed ${isDragging ? "var(--brand)" : "var(--border)"}`,
                borderRadius: 14,
                background: isDragging ? "var(--brand-bg)" : "var(--bg-base)",
                padding: "32px 16px",
                display: "flex", flexDirection: "column", alignItems: "center",
                cursor: "pointer",
                transition: "var(--ease)",
              }}
            >
              {uploading ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
                  <path d="M23 4v6h-6"/><path d="M1 20v-6h6"/>
                  <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/>
                  <path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                </svg>
              ) : (
                <>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: isDragging ? "var(--brand-bg)" : "var(--bg-surface)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isDragging ? "var(--brand)" : "var(--tx-3)"} strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: isDragging ? "var(--brand)" : "var(--tx-2)" }}>
                    {isDragging ? "Drop here" : "Drag & drop files"}
                  </p>
                  <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 3 }}>or click to browse</p>
                </>
              )}
            </div>
            <input id="dash-inp" type="file" multiple className="hidden"
              onChange={e => { uploadFiles(Array.from(e.target.files)); e.target.value = ""; }}/>

            <button className="btn-brand" onClick={() => navigate("/upload")}
              style={{ width: "100%", marginTop: 14, padding: "11px" }}>
              Go to Upload
            </button>
          </div>

          {/* Recent files */}
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--border-light)" }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "var(--tx-1)" }}>
                Recent Files
                <span className="badge badge-brand" style={{ marginLeft: 8, fontSize: 10 }}>{recentFiles.length}</span>
              </h3>
              <button onClick={() => navigate("/my-files")} style={{ fontSize: 12, color: "var(--brand)", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
                View all →
              </button>
            </div>

            {loading && [1,2,3,4,5].map(i => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid var(--border-light)" }}>
                <div className="skeleton" style={{ width: 34, height: 34, borderRadius: 8, flexShrink: 0 }}/>
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 12, width: "45%", marginBottom: 6 }}/>
                  <div className="skeleton" style={{ height: 10, width: "25%" }}/>
                </div>
                <div className="skeleton" style={{ height: 10, width: 50 }}/>
              </div>
            ))}

            {!loading && recentFiles.length === 0 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "48px 24px", color: "var(--tx-3)" }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--border)" strokeWidth="1.5" style={{ marginBottom: 12 }}>
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                </svg>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>No files yet</p>
                <p style={{ fontSize: 12, marginBottom: 16 }}>Upload your first file to get started</p>
                <button className="btn-brand" onClick={() => navigate("/upload")} style={{ padding: "8px 18px", fontSize: 12 }}>
                  Upload now
                </button>
              </div>
            )}

            {!loading && recentFiles.length > 0 && (
              <table className="t-table">
                <thead>
                  <tr><th>Name</th><th>Size</th><th>Date</th><th>Sharing</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {recentFiles.map(file => (
                    <tr key={file.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <FileIcon type={file.type}/>
                          </div>
                          <span style={{ fontWeight: 600, color: "var(--tx-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 130 }}>{file.name}</span>
                        </div>
                      </td>
                      <td>{fmtSize(file.size)}</td>
                      <td>{fmtDate(file.uploadedAt)}</td>
                      <td>
                        <span className={`badge ${file.isPublic ? "badge-green" : "badge-muted"}`}>
                          {file.isPublic ? "Public" : "Private"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button className="icon-btn info" title="Download" onClick={() => handleDownload(file.id, file.name)}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                          </button>
                          <button className="icon-btn danger" title="Delete" onClick={() => handleDelete(file.id)}>
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
          {quickActions.map((a, i) => (
            <button key={i} onClick={() => navigate(a.path)}
              className="card"
              style={{
                padding: "16px 18px",
                display: "flex", alignItems: "center", gap: 12,
                border: "1px solid var(--border)", background: "var(--bg-surface)",
                cursor: "pointer", textAlign: "left",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--brand)"; e.currentTarget.style.background = "var(--brand-bg)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--bg-surface)"; }}
            >
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--tx-1)" }}>{a.label}</p>
                <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2 }}>{a.sub}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </DashboardLayout>
  );
};

export default Dashboard;