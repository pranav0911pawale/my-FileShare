import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";

const FileIcon = ({ type }) => {
  const p = { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "var(--brand)", strokeWidth: "1.5" };
  if (type?.startsWith("image/")) return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
  if (type?.startsWith("video/")) return <svg {...p}><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>;
  return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
};

const fmtSize = (s) => { if (!s) return "0 B"; if (s < 1024) return `${s} B`; if (s < 1048576) return `${(s / 1024).toFixed(1)} KB`; return `${(s / 1048576).toFixed(1)} MB`; };
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";

const PublicFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { getToken } = useAuth();

  const fetchFiles = async () => {
    try {
      setLoading(true); setFiles([]);
      const token = await getToken();
      const res = await axios.get("http://localhost:8080/api/v1.0/files/public", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) setFiles(res.data);
    } catch (err) { toast.error(err.response?.data?.message || "Failed to load"); }
    finally { setLoading(false); }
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

  const handleOpen = async (file) => {
    try {
      const token = await getToken();
      const res = await axios.get(`http://localhost:8080/api/v1.0/files/${file.id}/download`, { headers: { Authorization: `Bearer ${token}` }, responseType: "blob" });
      const url = URL.createObjectURL(new Blob([res.data]));
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch { toast.error("Failed to open"); }
  };

  const filtered = files.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.type?.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => { fetchFiles(); }, []);

  return (
    <DashboardLayout activeMenu="Public Files">
      <div style={{ padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif", display: "flex", alignItems: "center", gap: 10 }}>
              Public Files
              {!loading && <span className="badge badge-brand">{filtered.length}</span>}
            </h1>
            <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>Files shared publicly by all users</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ position: "relative" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--tx-3)" strokeWidth="2" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input className="t-input" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, width: 180 }}/>
            </div>
            <button className="btn-ghost" onClick={fetchFiles} disabled={loading} style={{ padding: "8px 14px", fontSize: 13 }}>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {loading && <div className="card" style={{ overflow: "hidden" }}>{[1,2,3,4].map(i => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid var(--border-light)" }}>
            <div className="skeleton" style={{ width: 34, height: 34, borderRadius: 8, flexShrink: 0 }}/>
            <div style={{ flex: 1 }}><div className="skeleton" style={{ height: 12, width: "40%", marginBottom: 6 }}/><div className="skeleton" style={{ height: 10, width: "20%" }}/></div>
          </div>
        ))}</div>}

        {!loading && files.length === 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "72px 24px", border: "2px dashed var(--border)", borderRadius: 20, background: "var(--bg-surface)" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--tx-3)" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15 15 0 0 1 4 10 15 15 0 0 1-4 10 15 15 0 0 1-4-10 15 15 0 0 1 4-10z"/></svg>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "var(--tx-1)", marginBottom: 6 }}>No public files yet</p>
            <p style={{ fontSize: 13, color: "var(--tx-3)" }}>Files shared publicly by users will appear here</p>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="t-table">
              <thead><tr><th>Name</th><th>Size</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(file => (
                  <tr key={file.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 9, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <FileIcon type={file.type}/>
                        </div>
                        <div>
                          <p onClick={() => handleOpen(file)} style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)", cursor: "pointer", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 220 }}>{file.name}</p>
                          <span className="badge badge-green" style={{ fontSize: 10, marginTop: 2 }}>Public</span>
                        </div>
                      </div>
                    </td>
                    <td>{fmtSize(file.size)}</td>
                    <td>{fmtDate(file.uploadedAt)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="icon-btn primary" onClick={() => handleOpen(file)} title="Open">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </button>
                        <button className="icon-btn info" onClick={() => handleDownload(file.id, file.name)} title="Download">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PublicFiles;