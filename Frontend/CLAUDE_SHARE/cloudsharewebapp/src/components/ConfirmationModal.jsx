const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Delete", isLoading = false }) => {

    if (!isOpen) return null;

    return (
        // Backdrop
        <div
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm 
            z-50 flex items-center justify-center p-4">

            {/* Modal Box */}
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">

                {/* Icon */}
                <div className="flex flex-col items-center pt-8 pb-4 px-6">
                    <div className="w-14 h-14 bg-red-50 rounded-2xl 
                    flex items-center justify-center mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg"
                            width="28" height="28" viewBox="0 0 24 24"
                            fill="none" stroke="#ef4444" strokeWidth="1.5">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6"/>
                            <path d="M14 11v6"/>
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 text-center">
                        {title || "Are you sure?"}
                    </h3>

                    {/* Message */}
                    <p className="text-sm text-gray-400 text-center leading-relaxed">
                        {message || "This action cannot be undone."}
                    </p>
                </div>

                {/* Buttons */}
                <div className="flex items-center gap-3 p-6 pt-2">
                    {/* Cancel */}
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="flex-1 py-2.5 rounded-xl border border-gray-200 
                        text-sm font-medium text-gray-600 hover:bg-gray-50 
                        transition-all duration-200 disabled:opacity-50">
                        Cancel
                    </button>

                    {/* Confirm */}
                    <button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="flex-1 py-2.5 rounded-xl bg-red-500 
                        text-sm font-medium text-white hover:bg-red-600 
                        active:scale-95 transition-all duration-200 
                        disabled:opacity-50 flex items-center justify-center gap-2">
                        {isLoading ? (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg"
                                    width="16" height="16" viewBox="0 0 24 24"
                                    fill="none" stroke="currentColor" strokeWidth="2"
                                    className="animate-spin">
                                    <path d="M23 4v6h-6"/>
                                    <path d="M1 20v-6h6"/>
                                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"/>
                                    <path d="M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                                </svg>
                                Deleting...
                            </>
                        ) : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmationModal;