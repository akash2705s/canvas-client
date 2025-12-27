import { useState, useEffect } from 'react';
import { getApiUrl } from '../../utils/api';
import './css/ScriptModal.css';

function ScriptModal({ isOpen, onClose, elementId, elementName }) {
  const [scriptData, setScriptData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const getAuthToken = () => {
    const { getAuthToken } = require('../../utils/auth');
    return getAuthToken();
  };

  useEffect(() => {
    if (isOpen && elementId) {
      fetchScript();
    }
  }, [isOpen, elementId]);

  const fetchScript = async () => {
    setIsLoading(true);
    const authModule = await import('../../utils/auth');
    const token = authModule.getAuthToken();
    
    try {
      const response = await fetch(getApiUrl(`/api/scripts/embed/${elementId}`), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch script');
      }

      const data = await response.json();
      setScriptData(data);
    } catch (error) {
      console.error('Error fetching script:', error);
      alert('Failed to load embed script');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (scriptData?.script) {
      navigator.clipboard.writeText(scriptData.script);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="script-modal-overlay" onClick={(e) => {
      if (e.target.className === 'script-modal-overlay') {
        onClose();
      }
    }}>
      <div className="script-modal">
        <div className="script-modal-header">
          <h2>Embed Script - {elementName}</h2>
          <button className="script-modal-close" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="script-modal-content">
          {isLoading ? (
            <div className="script-loading">
              <div className="spinner"></div>
              <p>Loading script...</p>
            </div>
          ) : scriptData ? (
            <>
              <div className="script-instructions">
                <h3>Instructions:</h3>
                <ol>
                  {scriptData.instructions?.map((instruction, index) => (
                    <li key={index}>{instruction}</li>
                  ))}
                </ol>
              </div>

              <div className="script-code-container">
                <div className="script-code-header">
                  <span>Embed Script</span>
                  <button className="copy-button" onClick={handleCopy}>
                    {copied ? (
                      <>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M13.5 4L6 11.5L2.5 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Copied!
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <rect x="5" y="5" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                          <path d="M5 5V3a2 2 0 012-2h6a2 2 0 012 2v2" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="script-code">
                  <code>{scriptData.script}</code>
                </pre>
              </div>

              <div className="script-vast-info">
                <p><strong>VAST URL:</strong> <code>{scriptData.vastUrl}</code></p>
                {scriptData.mainVideoUrl && (
                  <p style={{ marginTop: '0.75rem' }}>
                    <strong>Main Video URL:</strong> <code>{scriptData.mainVideoUrl}</code>
                  </p>
                )}
                {!scriptData.mainVideoUrl && (
                  <p style={{ marginTop: '0.75rem', color: '#fbbf24', fontSize: '0.8125rem' }}>
                    ⚠️ Main Video URL not set. Please set it in the editor or replace YOUR_VIDEO_URL_HERE in the script.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="script-error">
              <p>Failed to load script</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ScriptModal;

