import { useState, useMemo } from 'react';
import { getDefaultBrandId } from '../../utils/auth';
import { getServerBaseUrl } from '../../utils/api';
import './css/ScriptModal.css';

function CanvasInitScriptModal({ isOpen, onClose, platform, tvEnvironment, videoPlayer }) {
    const [copied, setCopied] = useState(false);
    const brandId = getDefaultBrandId();

    const initScript = useMemo(() => {
        const serverBaseUrl = getServerBaseUrl();
        const vastUrl = brandId
            ? `${serverBaseUrl}/api/vastBrand/${brandId}/random`
            : 'https://www.canvas.space/brand_id/vast';

        return `canvas.init({
  player: "#player_reference",
  vast: "${vastUrl}",
  options: { //optional }
})`;
    }, [brandId]);

    const handleCopy = () => {
        navigator.clipboard.writeText(initScript);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([initScript], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'canvas-init-script.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    if (!isOpen) return null;

    return (
        <div
            className="script-modal-overlay"
            onClick={(e) => {
                if (e.target.className === 'script-modal-overlay') {
                    onClose();
                }
            }}
        >
            <div className="script-modal">
                <div className="script-modal-header">
                    <h2>Canvas Initialization Script</h2>
                    <button className="script-modal-close" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path
                                d="M15 5L5 15M5 5l10 10"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>

                <div className="script-modal-content">
                    <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
                        Download or copy this script to initialize Canvas interactive ads in your video player.
                    </p>

                    <div className="script-code-container">
                        <div className="script-code-header">
                            <span>Initialization Code</span>
                        </div>
                        <pre className="script-code">
                            <code>{initScript}</code>
                        </pre>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-start' }}>
                        <button
                            className="copy-button"
                            onClick={handleCopy}
                            style={{
                                padding: '0.75rem 1rem',
                                background: 'rgba(21, 93, 252, 1)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12.75px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                fontWeight: 600,
                                whiteSpace: 'nowrap'
                            }}
                        >
                            <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <g clip-path="url(#clip0_161_805)">
                                    <path d="M14.1633 5.66504H7.08142C6.29917 5.66504 5.66504 6.29917 5.66504 7.08142V14.1633C5.66504 14.9455 6.29917 15.5797 7.08142 15.5797H14.1633C14.9455 15.5797 15.5797 14.9455 15.5797 14.1633V7.08142C15.5797 6.29917 14.9455 5.66504 14.1633 5.66504Z" stroke="white" stroke-width="1.41638" stroke-linecap="round" stroke-linejoin="round" />
                                    <path d="M2.83239 11.3307C2.05339 11.3307 1.41602 10.6933 1.41602 9.91428V2.83239C1.41602 2.05339 2.05339 1.41602 2.83239 1.41602H9.91428C10.6933 1.41602 11.3307 2.05339 11.3307 2.83239" stroke="white" stroke-width="1.41638" stroke-linecap="round" stroke-linejoin="round" />
                                </g>
                                <defs>
                                    <clipPath id="clip0_161_805">
                                        <rect width="16.9965" height="16.9965" fill="white" />
                                    </clipPath>
                                </defs>
                            </svg>

                            Copy
                        </button>
                        <button
                            onClick={handleDownload}
                            style={{
                                padding: '0.75rem 1rem',
                                background: 'rgba(0, 168, 107, 1)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '12.75px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                fontWeight: 600,
                                whiteSpace: 'nowrap'
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                <path
                                    d="M8 2v9m0 0l3-3m-3 3L5 8M3 14h10"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                            Download
                        </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                        <button
                            onClick={onClose}
                            style={{
                                padding: '0.75rem 1.5rem',
                                background: 'rgba(29, 41, 61, 1)',
                                color: '#e2e8f0',
                                border: 'none',
                                borderRadius: '12.75px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '17px',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CanvasInitScriptModal;

