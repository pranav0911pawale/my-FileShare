import { useState, useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";
import { useNavigate } from "react-router-dom";
import FileCard from "../components/FileCard";
import ConfirmationModal from "../components/ConfirmationModal";

const FileIcon = ({ type }) => {
  const p = { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: "var(--brand)", strokeWidth: "1.5" };
  if (type?.startsWith("image/")) return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>;
  if (type?.startsWith("video/")) return <svg {...p}><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>;
  if (type === "application/pdf") return <svg {...p} stroke="var(--red)"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
  return <svg {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>;
};

const fmtSize = (s) => { if (!s) return "0 B"; if (s < 1024) return `${s} B`; if (s < 1048576) return `${(s / 1024).toFixed(1)} KB`; return `${(s / 1048576).toFixed(1)} MB`; };
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "—";

const MyFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [search, setSearch] = useState("");
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, loading: false });
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const fetchFiles = async () => {
    try {
      setLoading(true); setFiles([]);
      const token = await getToken();
      const res = await axios.get("http://localhost:8080/api/v1.0/files/my", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200) setFiles(res.data);
    } catch (err) { toast.error(err.response?.data?.message || "Failed to load files"); }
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

  const handleToggleVisibility = async (fileId) => {
    try {
      const token = await getToken();
      const res = await axios.patch(`http://localhost:8080/api/v1.0/files/${fileId}/visibility`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setFiles(p => p.map(f => f.id === fileId ? { ...f, isPublic: res.data.isPublic } : f));
      toast.success(`Now ${res.data.isPublic ? "Public" : "Private"}`);
    } catch { toast.error("Failed to update"); }
  };

  const confirmDelete = async () => {
    try {
      setDeleteModal(p => ({ ...p, loading: true }));
      const token = await getToken();
      await axios.delete(`http://localhost:8080/api/v1.0/files/${deleteModal.id}`, { headers: { Authorization: `Bearer ${token}` } });
      setFiles(p => p.filter(f => f.id !== deleteModal.id));
      toast.success("File deleted");
    } catch { toast.error("Delete failed"); }
    finally { setDeleteModal({ open: false, id: null, loading: false }); }
  };

  const filtered = files.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.type?.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => { fetchFiles(); }, []);

  return (
    <DashboardLayout activeMenu="My Files">
      <div style={{ padding: 28 }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif", display: "flex", alignItems: "center", gap: 10 }}>
              My Files
              {!loading && <span className="badge badge-brand">{files.length}</span>}
            </h1>
            <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>Your uploaded files</p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {/* Search */}
            <div style={{ position: "relative" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--tx-3)" strokeWidth="2" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}>
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                className="t-input"
                placeholder="Search files..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, width: 200 }}
              />
            </div>

            {/* View toggle */}
            <div style={{ display: "flex", background: "var(--bg-muted)", borderRadius: 8, padding: 3, gap: 2 }}>
              {[
                ["list", <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>],
                ["grid", <><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></>],
              ].map(([mode, icon]) => (
                <button key={mode} onClick={() => setViewMode(mode)}
                  style={{
                    padding: "6px 8px", borderRadius: 6, border: "none",
                    background: viewMode === mode ? "var(--bg-surface)" : "transparent",
                    color: viewMode === mode ? "var(--brand)" : "var(--tx-3)",
                    cursor: "pointer", boxShadow: viewMode === mode ? "var(--shadow-sm)" : "none",
                    transition: "var(--ease)",
                  }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{icon}</svg>
                </button>
              ))}
            </div>

            <button className="btn-ghost" onClick={fetchFiles} disabled={loading} style={{ padding: "8px 14px", fontSize: 13 }}>
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Skeleton */}
        {loading && (
          <div className="card" style={{ overflow: "hidden" }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid var(--border-light)" }}>
                <div className="skeleton" style={{ width: 34, height: 34, borderRadius: 8, flexShrink: 0 }}/>
                <div style={{ flex: 1 }}>
                  <div className="skeleton" style={{ height: 12, width: "40%", marginBottom: 6 }}/>
                  <div className="skeleton" style={{ height: 10, width: "20%" }}/>
                </div>
                <div className="skeleton" style={{ height: 24, width: 60, borderRadius: 999 }}/>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && files.length === 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "72px 24px", border: "2px dashed var(--border)", borderRadius: 20, background: "var(--bg-surface)" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--tx-3)" strokeWidth="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            </div>
            <p style={{ fontSize: 15, fontWeight: 700, color: "var(--tx-1)", marginBottom: 6 }}>No files yet</p>
            <p style={{ fontSize: 13, color: "var(--tx-3)", marginBottom: 20 }}>Upload your first file to get started</p>
            <button className="btn-brand" onClick={() => navigate("/upload")} style={{ padding: "10px 22px" }}>Upload now</button>
          </div>
        )}

        {/* No results */}
        {!loading && files.length > 0 && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px 24px", color: "var(--tx-3)" }}>
            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>No results for "{search}"</p>
            <button onClick={() => setSearch("")} style={{ fontSize: 13, color: "var(--brand)", background: "none", border: "none", cursor: "pointer" }}>Clear search</button>
          </div>
        )}

        {/* List view */}
        {!loading && filtered.length > 0 && viewMode === "list" && (
          <div className="card" style={{ overflow: "hidden" }}>
            <table className="t-table">
              <thead><tr><th>Name</th><th>Size</th><th>Date</th><th>Sharing</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(file => (
                  <tr key={file.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 9, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          <FileIcon type={file.type}/>
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p
                            onClick={() => window.open(`http://localhost:8080/api/v1.0/uploads/${file.fileLocation?.split(/[/\\]/).pop()}`, "_blank")}
                            style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)", cursor: "pointer", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180 }}
                          >{file.name}</p>
                          <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180 }}>{file.type}</p>
                        </div>
                      </div>
                    </td>
                    <td>{fmtSize(file.size)}</td>
                    <td>{fmtDate(file.uploadedAt)}</td>
                    <td>
                      <button onClick={() => handleToggleVisibility(file.id)}
                        className={`badge ${file.isPublic ? "badge-green" : "badge-muted"}`}
                        style={{ border: "none", cursor: "pointer" }}>
                        {file.isPublic ? "Public" : "Private"}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="icon-btn info" onClick={() => handleDownload(file.id, file.name)} title="Download">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        </button>
                        <button className="icon-btn danger" onClick={() => setDeleteModal({ open: true, id: file.id, loading: false })} title="Delete">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Grid view */}
        {!loading && filtered.length > 0 && viewMode === "grid" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {filtered.map(file => (
              <FileCard key={file.id} file={file}
                onDelete={id => setDeleteModal({ open: true, id, loading: false })}
                onVisibilityToggle={handleToggleVisibility}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmationModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null, loading: false })}
        onConfirm={confirmDelete}
        title="Delete File"
        message="This action cannot be undone. The file will be permanently removed."
        confirmText="Delete"
        isLoading={deleteModal.loading}
      />
    </DashboardLayout>
  );
};

export default MyFiles;