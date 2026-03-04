import { useAuth } from "@clerk/clerk-react";
import axios from "axios";
import { toast } from "react-hot-toast";

const FileCard = ({ file, onDelete, onVisibilityToggle, onDownload }) => {

   const getFileIcon = (type) => {

    // IMAGE
    if (type?.startsWith('image/')) {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
            </svg>
        );
    }

    // VIDEO
    if (type?.startsWith('video/')) {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#e11d48" strokeWidth="1.5">
                <polygon points="23 7 16 12 23 17 23 7"/>
                <rect x="1" y="5" width="15" height="14" rx="2"/>
            </svg>
        );
    }

    // AUDIO
    if (type?.startsWith('audio/')) {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5">
                <path d="M9 18V5l12-2v13"/>
                <circle cx="6" cy="18" r="3"/>
                <circle cx="18" cy="16" r="3"/>
            </svg>
        );
    }

    // PDF
    if (type === 'application/pdf') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
        );
    }

    // DOC / DOCX
    if (type === 'application/msword' ||
        type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <line x1="10" y1="9" x2="8" y2="9"/>
            </svg>
        );
    }

    // XLS / XLSX
    if (type === 'application/vnd.ms-excel' ||
        type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="8" y1="13" x2="16" y2="13"/>
                <line x1="8" y1="17" x2="16" y2="17"/>
                <line x1="12" y1="13" x2="12" y2="17"/>
            </svg>
        );
    }

    // PPT / PPTX
    if (type === 'application/vnd.ms-powerpoint' ||
        type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <circle cx="10" cy="13" r="2"/>
                <line x1="12" y1="13" x2="16" y2="13"/>
            </svg>
        );
    }

    // TXT / TEXT
    if (type === 'text/plain') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <line x1="10" y1="9" x2="8" y2="9"/>
            </svg>
        );
    }

    // ZIP / RAR
    if (type === 'application/zip' ||
        type === 'application/x-rar-compressed' ||
        type === 'application/x-zip-compressed') {
        return (
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
                viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="10" x2="12" y2="10"/>
                <line x1="12" y1="13" x2="12" y2="13"/>
                <line x1="12" y1="16" x2="12" y2="18"/>
            </svg>
        );
    }

    // DEFAULT — generic file
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"
            viewBox="0 0 24 24" fill="none" stroke="#9333ea" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
        </svg>
    );
};

    const formatSize = (size) => {
        if (size < 1024) return `${size} B`;
        if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
        return `${(size / (1024 * 1024)).toFixed(1)} MB`;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    return (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm 
        hover:shadow-md transition-all duration-200 hover:-translate-y-1 
        overflow-hidden group">
{/* Card Top — Icon Area */}
<div
    onClick={() => file.type?.startsWith('image/') && 
        window.open(`http://localhost:8080/api/v1.0/uploads/${file.fileLocation.split('\\').pop().split('/').pop()}`, '_blank')}
    className={`relative bg-purple-50 h-32 flex items-center 
    justify-center group-hover:bg-purple-100 transition-colors duration-200
    ${file.type?.startsWith('image/') ? 'cursor-pointer' : 'cursor-default'}`}>

   <div
    onClick={() => window.open(
        `http://localhost:8080/api/v1.0/uploads/${file.fileLocation.split('\\').pop().split('/').pop()}`,
        '_blank'
    )}
    className="w-16 h-16 bg-white rounded-2xl shadow-sm 
    flex items-center justify-center cursor-pointer
    hover:scale-110 transition-transform duration-200">
    {getFileIcon(file.type)}
</div>

    {/* Image hover overlay */}
    {file.type?.startsWith('image/') && (
        <div className="absolute inset-0 bg-purple-600/0 group-hover:bg-purple-600/10 
        transition-all duration-200 rounded-t-2xl flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity 
            duration-200 text-xs font-medium text-purple-700 bg-white/80 
            px-2 py-1 rounded-full">
                Click to view
            </span>
        </div>
    )}

    {/* Public/Private Badge */}
    <div className={`absolute top-3 right-3 flex items-center gap-1 
    px-2 py-1 rounded-full text-xs font-medium
    ${file.isPublic
        ? 'bg-green-50 text-green-600'
        : 'bg-gray-100 text-gray-500'}`}>
        {file.isPublic ? (
            <>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 
                    15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                </svg>
                Public
            </>
        ) : (
            <>
                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                Private
            </>
        )}
    </div>
</div>

            {/* Card Bottom — Info Area */}
            <div className="p-4">

                {/* File Name */}
                <p className="text-sm font-semibold text-gray-800 truncate mb-1">
                    {file.name}
                </p>

                {/* File Type */}
                <p className="text-xs text-gray-400 truncate mb-3">
                    {file.type}
                </p>

                {/* Size and Date */}
                <div className="flex items-center justify-between mb-4">
                    <span className="text-xs text-gray-500 bg-gray-50 
                    px-2 py-1 rounded-lg">
                        {formatSize(file.size)}
                    </span>
                    <span className="text-xs text-gray-400">
                        {formatDate(file.uploadedAt)}
                    </span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-50">

                    {/* Toggle Visibility */}
                    <button
                        onClick={() => onVisibilityToggle(file.id)}
                        className={`flex-1 flex items-center justify-center gap-1.5 
                        py-1.5 rounded-lg text-xs font-medium transition-all duration-200
                        ${file.isPublic
                            ? 'bg-green-50 text-green-600 hover:bg-green-100'
                            : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                        {file.isPublic ? 'Make Private' : 'Make Public'}
                    </button>

                    {/* Download */}
                    <button
                        onClick={() => onDownload(file.id, file.name)}
                        className="w-8 h-8 flex items-center justify-center 
                        rounded-lg bg-blue-50 text-blue-500 hover:bg-blue-100 
                        transition-all duration-150 hover:scale-110 active:scale-95"
                        title="Download">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="7 10 12 15 17 10"/>
                            <line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                    </button>

                    {/* Delete */}
                    <button
                        onClick={() => onDelete(file.id)}
                        className="w-8 h-8 flex items-center justify-center 
                        rounded-lg bg-red-50 text-red-500 hover:bg-red-100 
                        transition-all duration-150 hover:scale-110 active:scale-95"
                        title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"
                            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6"/>
                            <path d="M14 11v6"/>
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FileCard;