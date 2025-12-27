import { useState } from 'react';
import './css/CreateElementModal.css';

function CreateElementModal({ isOpen, onClose, onCreate }) {
  const [elementName, setElementName] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedLBannerSubtype, setSelectedLBannerSubtype] = useState('');

  if (!isOpen) return null;

  const elementTypes = [
    {
      id: 'l-banner',
      icon: '📱',
      title: 'L Banner',
      description: 'Two banners in L-shaped layout'
    },
    {
      id: 'corner-banner',
      icon: '📍',
      title: 'Corner Banner',
      description: 'Corner-positioned overlay banner'
    },
    {
      id: 'full-page-ad',
      icon: '🖼️',
      title: 'Full Page Ad',
      description: 'Full-screen interstitial overlay'
    }
  ];

  const lBannerSubtypes = [
    {
      id: 'left-bottom',
      title: 'Left Bottom',
      description: 'Vertical banner on left, horizontal banner at bottom'
    },
    {
      id: 'right-bottom',
      title: 'Right Bottom',
      description: 'Vertical banner on right, horizontal banner at bottom'
    }
  ];

  const handleTypeSelect = (typeId) => {
    setSelectedType(typeId);
    if (typeId !== 'l-banner') {
      setSelectedLBannerSubtype('');
    }
  };

  const handleCreate = () => {
    if (elementName.trim() && selectedType) {
      // For L-banner, require subtype selection
      if (selectedType === 'l-banner' && !selectedLBannerSubtype) {
        return;
      }
      // Pass subtype for L-banner, or just type for others
      const finalType = selectedType === 'l-banner' 
        ? `${selectedType}-${selectedLBannerSubtype}` 
        : selectedType;
      onCreate(elementName, finalType);
      setElementName('');
      setSelectedType('');
      setSelectedLBannerSubtype('');
      onClose();
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target.className === 'create-element-modal-overlay') {
      onClose();
    }
  };

  return (
    <div className="create-element-modal-overlay" onClick={handleOverlayClick}>
      <div className="create-element-modal-content">
        <div className="create-element-modal-header">
          <div className="modal-title-section">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="modal-icon">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div>
              <h2>Create Interactive Element</h2>
              <p className="modal-subtitle">Select element type and provide a name to get started</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        <div className="create-element-modal-body">
          <div className="form-group">
            <label htmlFor="element-name">Element Name</label>
            <input
              id="element-name"
              type="text"
              value={elementName}
              onChange={(e) => setElementName(e.target.value)}
              placeholder="e.g., Holiday Spin to Win, Product Survey"
              className="element-name-input"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label>Select Element Type</label>
            <div className="element-types-grid">
              {elementTypes.map((type) => (
                <button
                  key={type.id}
                  className={`element-type-card ${selectedType === type.id ? 'selected' : ''}`}
                  onClick={() => handleTypeSelect(type.id)}
                >
                  <div className="element-type-icon">{type.icon}</div>
                  <h3>{type.title}</h3>
                  <p>{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          {selectedType === 'l-banner' && (
            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label>Select L-Banner Layout</label>
              <div className="element-types-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                {lBannerSubtypes.map((subtype) => (
                  <button
                    key={subtype.id}
                    className={`element-type-card ${selectedLBannerSubtype === subtype.id ? 'selected' : ''}`}
                    onClick={() => setSelectedLBannerSubtype(subtype.id)}
                  >
                    <h3>{subtype.title}</h3>
                    <p>{subtype.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="create-element-modal-footer">
          <button 
            className="btn-modal-create-element" 
            onClick={handleCreate}
            disabled={!elementName.trim() || !selectedType || (selectedType === 'l-banner' && !selectedLBannerSubtype)}
          >
            Create Element
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreateElementModal;

