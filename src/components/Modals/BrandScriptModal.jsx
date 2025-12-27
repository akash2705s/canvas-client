import { useMemo, useState } from 'react';
import { getServerBaseUrl } from '../../utils/api';
import './css/ScriptModal.css';

const CDN_BASE =
  'https://cdn.jsdelivr.net/gh/akash768145s/Canvas@1.0/dist/canvas-player.min';

function BrandScriptModal({ isOpen, onClose, brandId, brandName }) {
  const [copied, setCopied] = useState(false);

  const scriptPayload = useMemo(() => {
    const safeBrandId = brandId || 'YOUR_BRAND_ID';
    const serverBaseUrl = getServerBaseUrl();
    const vastUrl = `${serverBaseUrl}/api/vastBrand/${safeBrandId}/random`;

    const script = `<script src="${CDN_BASE}.js"></script>
<script>
  document.addEventListener("DOMContentLoaded", async () => {
    await canvasplayer.init({
      vastUrl: "${vastUrl}",
    });
  });
</script>`;

    return { script, vastUrl };
  }, [brandId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(scriptPayload.script);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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
          <h2>Brand Script {brandName ? `- ${brandName}` : ''}</h2>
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
          <div className="script-instructions">
            <h3>Instructions:</h3>
            <ol>
              <li>Load the CSS + player container exactly once in your shell layout.</li>
              <li>Copy the script below into your page (after the markup).</li>
              <li>Provide your own video source on the video element.</li>
              <li>
                The VAST endpoint will rotate between all running L-Banners
                for this brand.
              </li>
            </ol>
          </div>

          <div className="script-code-container">
            <div className="script-code-header">
              <span>Brand Embed Script</span>
              <button className="copy-button" onClick={handleCopy}>
                {copied ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M13.5 4L6 11.5 2.5 8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <rect
                        x="5"
                        y="5"
                        width="8"
                        height="8"
                        rx="1"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M5 5V3a2 2 0 012-2h6a2 2 0 012 2v2"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="script-code">
              <code>{scriptPayload.script}</code>
            </pre>
          </div>

          <div className="script-vast-info">
            <p>
              <strong>Brand VAST Endpoint:</strong>{' '}
              <code>{scriptPayload.vastUrl}</code>
            </p>
            <p style={{ marginTop: '0.75rem', color: '#fbbf24', fontSize: '0.8125rem' }}>
              Note: Set your own video source on the player (the script leaves
              it blank).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BrandScriptModal;

