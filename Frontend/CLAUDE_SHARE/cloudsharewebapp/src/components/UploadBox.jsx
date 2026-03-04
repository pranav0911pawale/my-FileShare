import { useRef, useState } from "react";

const FILE_TYPES = ["Images", "PDF", "Videos", "Audio", "Docs", "ZIP"];

const UploadBox = ({ onFilesSelected }) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e) => {
    e.preventDefault(); setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) onFilesSelected(dropped);
  };
  const handleChange = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length) onFilesSelected(selected);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current.click()}
      style={{
        border: `2px dashed ${isDragging ? "var(--brand)" : "var(--border)"}`,
        borderRadius: 16,
        background: isDragging ? "var(--brand-bg)" : "var(--bg-surface)",
        padding: "48px 24px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transition: "all 0.2s ease",
        transform: isDragging ? "scale(1.01)" : "scale(1)",
      }}
    >
      {/* Upload icon */}
      <div style={{
        width: 56, height: 56,
        borderRadius: 14,
        background: isDragging ? "var(--brand-bg)" : "var(--bg-muted)",
        border: `1px solid ${isDragging ? "var(--brand)" : "var(--border)"}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: 16,
        transition: "all 0.2s ease",
      }}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24" height="24" viewBox="0 0 24 24"
          fill="none"
          stroke={isDragging ? "var(--brand)" : "var(--tx-3)"}
          strokeWidth="1.8"
          strokeLinecap="round"
          style={{ transition: "all 0.2s ease", transform: isDragging ? "translateY(-2px)" : "translateY(0)" }}
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </div>

      {/* Text */}
      <p style={{
        fontSize: 15, fontWeight: 700,
        color: isDragging ? "var(--brand)" : "var(--tx-1)",
        marginBottom: 6, fontFamily: "'Outfit', sans-serif",
        transition: "color 0.2s ease",
      }}>
        {isDragging ? "Drop files here" : "Drag & drop files here"}
      </p>
      <p style={{
        fontSize: 13, color: "var(--tx-3)", marginBottom: 20,
      }}>
        or click to browse from your computer
      </p>

      {/* File type pills */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
        {FILE_TYPES.map((type) => (
          <span key={type} style={{
            fontSize: 11, fontWeight: 600,
            color: "var(--tx-3)",
            background: "var(--bg-muted)",
            border: "1px solid var(--border)",
            padding: "3px 10px", borderRadius: 999,
            letterSpacing: "0.02em",
          }}>
            {type}
          </span>
        ))}
      </div>

      {/* Hidden input */}
      <input
        ref={inputRef}
        type="file"
        multiple
        style={{ display: "none" }}
        onChange={handleChange}
      />
    </div>
  );
};

export default UploadBox;