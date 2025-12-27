import { useState } from 'react';
import './css/AddBrandModal.css';

function AddBrandModal({ isOpen, onClose, onAddBrand }) {
    const [brandName, setBrandName] = useState('');

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (brandName.trim()) {
            onAddBrand(brandName);
            setBrandName('');
            onClose();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            handleSubmit();
        }
    };

    const handleOverlayClick = (e) => {
        if (e.target.className === 'add-brand-modal-overlay') {
            onClose();
        }
    };

    return (
        <div className="add-brand-modal-overlay" onClick={handleOverlayClick}>
            <div className="add-brand-modal-content">
                <div className="add-brand-modal-header">
                    <h2>Add New Brand</h2>
                    <button className="modal-close-btn" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>

                <div className="add-brand-modal-body">
                    <div className="form-group">
                        <label htmlFor="brand-name">Brand Name</label>
                        <div className="brand-input-wrapper">
                            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <rect x="2" y="2" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M2 6h14M6 2v14" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                            <input
                                id="brand-name"
                                type="text"
                                value={brandName}
                                onChange={(e) => setBrandName(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter brand name"
                                className="brand-input"
                                autoFocus
                            />
                        </div>
                    </div>

                    <p className="brand-hint">
                        Create a new brand to organize your interactive ads and manage team access.
                    </p>
                </div>

                <div className="add-brand-modal-footer">
                    <button className="btn-modal-cancel" onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className="btn-modal-create"
                        onClick={handleSubmit}
                        disabled={!brandName.trim()}
                    >
                        Create Brand
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AddBrandModal;

