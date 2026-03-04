import { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import DashboardLayout from "../layout/DashboardLayout";
import UploadBox from "../components/UploadBox";
import { useUserCredits } from "../context/UserCreditsContext";

const fmtSize = (s) => { if (s < 1024) return `${s} B`; if (s < 1048576) return `${(s / 1024).toFixed(1)} KB`; return `${(s / 1048576).toFixed(1)} MB`; };

const Upload = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const { getToken } = useAuth();
  const { credits, fetchCredits } = useUserCredits();
  const navigate = useNavigate();

  const handleFilesSelected = (selected) => {
    if (selected.length > credits) { toast.error(`Need ${selected.length} credits, you have ${credits}.`); return; }
    setFiles(selected);
  };

  const handleRemove = (i) => setFiles(p => p.filter((_, idx) => idx !== i));

  const handleUpload = async () => {
    if (!files.length) { toast.error("Select at least one file."); return; }
    if (files.length > credits) { toast.error("Not enough credits."); return; }
    try {
      setUploading(true);
      const token = await getToken();
      const fd = new FormData();
      files.forEach(f => fd.append("files", f));
      const res = await axios.post("http://localhost:8080/api/v1.0/files/upload", fd, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 201) { toast.success(`${files.length} file(s) uploaded!`); setFiles([]); fetchCredits(); navigate("/my-files"); }
    } catch (err) { toast.error(err.response?.data?.message || "Upload failed"); }
    finally { setUploading(false); }
  };

  return (
    <DashboardLayout activeMenu="Upload">
      <div style={{ padding: 28, maxWidth: 640, margin: "0 auto" }}>

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: "var(--tx-1)", letterSpacing: "-0.4px", fontFamily: "'Outfit', sans-serif" }}>
            Upload Files
          </h1>
          <p style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 3 }}>
            You have <span style={{ color: "var(--brand)", fontWeight: 700 }}>{credits}</span> credits remaining
          </p>
        </div>

        <UploadBox onFilesSelected={handleFilesSelected} />

        {files.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, color: "var(--tx-1)" }}>
                Selected Files
                <span className="badge badge-brand" style={{ marginLeft: 8 }}>{files.length}</span>
              </h3>
            </div>

            <div className="card" style={{ overflow: "hidden" }}>
              {files.map((file, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "13px 16px",
                  borderBottom: i < files.length - 1 ? "1px solid var(--border-light)" : "none",
                }}>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: "var(--brand-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand)" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                    </svg>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-1)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{file.name}</p>
                    <p style={{ fontSize: 11, color: "var(--tx-3)", marginTop: 2 }}>{fmtSize(file.size)}</p>
                  </div>
                  <button className="icon-btn danger" onClick={() => handleRemove(i)}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="btn-brand"
              style={{ width: "100%", marginTop: 14, padding: "13px", fontSize: 14, borderRadius: 12, opacity: uploading ? 0.7 : 1, cursor: uploading ? "not-allowed" : "pointer" }}
            >
              {uploading ? "Uploading..." : `Upload ${files.length} file${files.length > 1 ? "s" : ""}`}
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Upload;