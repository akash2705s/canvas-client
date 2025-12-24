import React, { useState } from 'react';
import './FullPageAdEditor.css';

function FullPageAdEditor({ section, data, setData }) {
  // UI state (not persisted)
  const [isContentOpen, setIsContentOpen] = useState(true);
  const [isAnimationOpen, setIsAnimationOpen] = useState(false);
  const [isBehaviorOpen, setIsBehaviorOpen] = useState(false);
  const [isVastOpen, setIsVastOpen] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false); // For preview transition

  // Extract values from nested data structure
  const content = data?.configuration?.content || {};
  const animation = data?.configuration?.animation || {};
  const behavior = data?.configuration?.behavior || {};
  const vast = data?.configuration?.vast || {};
  const vastDisplay = vast?.display || {};

  const contentType = content.type || 'poll';
  const backgroundColor = content.backgroundColor || '#000000';
  const uploadedContent = content.uploadedMedia || null;
  const mediaSource = content.mediaSource || '';
  const overlayOpacity = content.overlayOpacity || 0.8;
  const showCloseButton = content.showCloseButton !== false;
  const closeButtonPosition = content.closeButtonPosition || 'top-right';
  const headline = content.headline || '';
  const description = content.description || '';
  const ctaButtonText = content.ctaButton?.text || 'Learn More';
  const ctaButtonColor = content.ctaButton?.color || '#10b981';
  const ctaButtonUrl = content.ctaButton?.url || '';
  const showCTAButton = content.ctaButton?.show || false;

  // Poll configuration
  const poll = content.poll || {};
  const pollQuestion = poll.question || content.pollQuestion || '';
  const pollOptions = poll.options || content.pollOptions || ['', ''];
  const pollHeading = poll.heading || '';

  // Background images
  const pollBackgroundImage = poll.backgroundImage || content.pollBackgroundImage || '';
  const pollBackgroundImageUploaded = poll.backgroundImageUploaded || content.pollBackgroundImageUploaded || null;
  const qrBackgroundImage = poll.qrBackgroundImage || content.qrBackgroundImage || '';
  const qrBackgroundImageUploaded = poll.qrBackgroundImageUploaded || content.qrBackgroundImageUploaded || null;

  // QR Code configuration
  const qrCode = poll.qrCode || {};
  const qrCodeUrl = qrCode.url || qrCode.uploadedMedia || '';
  const qrCodeUploaded = qrCode.uploadedMedia || null;
  const qrCodeText = qrCode.text || "Send your child a custom letter from Santa";
  const qrCodeSubtext = qrCode.subtext || "Scan Here";
  const qrCodeBranding = qrCode.branding || "Brought to you by PackageFromSanta.com";


  const animationType = animation.type || 'fade';
  const animationDuration = animation.duration || 0.3;

  const dismissOnClick = behavior.dismissOnClick || false;
  const dismissDelay = behavior.dismissDelay || 0;
  const showCountdown = behavior.showCountdown || false;

  // Time triggers for full-page ads
  const timeTriggers = vastDisplay.timeTriggers || [];

  // Helper function to update nested data structure
  const updateData = (path, value) => {
    if (!setData) return;

    const pathParts = path.split('.');
    const newData = JSON.parse(JSON.stringify(data)); // Deep clone

    let current = newData;
    for (let i = 0; i < pathParts.length - 1; i++) {
      if (!current[pathParts[i]]) {
        current[pathParts[i]] = {};
      }
      current = current[pathParts[i]];
    }
    current[pathParts[pathParts.length - 1]] = value;

    setData(newData);
  };

  // Handle content type change
  const handleContentTypeChange = (newType) => {
    const newContent = {
      type: newType,
      backgroundColor: content.backgroundColor || '#000000',
      overlayOpacity: content.overlayOpacity || 0.8,
      showCloseButton: content.showCloseButton !== false,
      closeButtonPosition: content.closeButtonPosition || 'top-right'
    };

    if (newType === 'image' || newType === 'video') {
      newContent.mediaSource = content.mediaSource || '';
      newContent.uploadedMedia = content.uploadedMedia || null;
      newContent.headline = content.headline || '';
      newContent.description = content.description || '';
      newContent.ctaButton = content.ctaButton || { show: false, text: 'Learn More', color: '#10b981', url: '' };
    } else if (newType === 'poll') {
      // Poll type: full-page banner with poll and QR code
      newContent.poll = content.poll || {
        question: '',
        heading: '',
        options: ['', ''],
        backgroundImage: '',
        backgroundImageUploaded: null,
        qrBackgroundImage: '',
        qrBackgroundImageUploaded: null,
        qrCode: {
          text: "Send your child a custom letter from Santa",
          subtext: "Scan Here",
          branding: "Brought to you by PackageFromSanta.com",
          url: '',
          uploadedMedia: null
        }
      };
    }

    updateData('configuration.content', newContent);
  };

  const handlePollBackgroundUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Background image must be an image file');
        return;
      }
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        updateData('configuration.content.poll.backgroundImageUploaded', event.target?.result);
        updateData('configuration.content.poll.backgroundImageFileName', file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQRBackgroundUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Background image must be an image file');
        return;
      }
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        updateData('configuration.content.poll.qrBackgroundImageUploaded', event.target?.result);
        updateData('configuration.content.poll.qrBackgroundImageFileName', file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQRCodeUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('QR code must be an image file');
        return;
      }
      const maxSize = 2 * 1024 * 1024; // 2MB
      if (file.size > maxSize) {
        alert('File size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        updateData('configuration.content.poll.qrCode.uploadedMedia', event.target?.result);
        updateData('configuration.content.poll.qrCode.fileName', file.name);
      };
      reader.readAsDataURL(file);
    }
  };



  const handleContentUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        alert('Please upload an image or video file');
        return;
      }

      // Validate file size (e.g., 10MB limit)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        // Store both the preview URL and file metadata
        updateData('configuration.content.uploadedMedia', event.target?.result);
        updateData('configuration.content.fileName', file.name);
        updateData('configuration.content.fileType', file.type);
        updateData('configuration.content.fileSize', file.size);
      };
      reader.readAsDataURL(file);
    }
  };

  const propertiesPanel = (
    <>
      {/* Content Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsContentOpen(!isContentOpen)}>
          <h3>Content</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isContentOpen ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isContentOpen ? 'open' : ''}`}>
          <div className="property-group">
            <label>Content Type</label>
            <select
              value={contentType}
              onChange={(e) => handleContentTypeChange(e.target.value)}
              className="property-select"
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="poll">Poll</option>
            </select>
          </div>

          {(contentType === 'image' || contentType === 'video') && (
            <>
              <div className="property-group">
                <label>{contentType === 'image' ? 'Image' : 'Video'} Source</label>
                <input
                  type="text"
                  value={mediaSource}
                  onChange={(e) => updateData('configuration.content.mediaSource', e.target.value)}
                  className="property-input"
                  placeholder="Enter URL or upload file"
                />
              </div>

              <div className="property-group">
                <label>Upload {contentType === 'image' ? 'Image' : 'Video'}</label>
                <input
                  type="file"
                  accept={contentType === 'image' ? 'image/*' : 'video/*'}
                  onChange={handleContentUpload}
                  className="property-file-input"
                />
              </div>
            </>
          )}

          <div className="property-group">
            <label>Background Color</label>
            <div className="color-picker-group">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => updateData('configuration.content.backgroundColor', e.target.value)}
                className="property-color-picker"
              />
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => updateData('configuration.content.backgroundColor', e.target.value)}
                className="property-input color-input"
                placeholder="#000000"
              />
            </div>
          </div>

          <div className="property-group">
            <label>Overlay Opacity: {Math.round(overlayOpacity * 100)}%</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={overlayOpacity}
              onChange={(e) => updateData('configuration.content.overlayOpacity', Number(e.target.value))}
              className="property-slider"
            />
          </div>

          {(contentType === 'image' || contentType === 'video') && (
            <>
              <div className="property-group">
                <label>Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => updateData('configuration.content.headline', e.target.value)}
                  className="property-input"
                  placeholder="Enter headline text"
                />
              </div>

              <div className="property-group">
                <label>Description</label>
                <textarea
                  value={description}
                  onChange={(e) => updateData('configuration.content.description', e.target.value)}
                  className="property-textarea"
                  placeholder="Enter description text"
                  rows="3"
                />
              </div>

              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={showCTAButton}
                    onChange={(e) => updateData('configuration.content.ctaButton.show', e.target.checked)}
                  />
                  <span>Show CTA Button</span>
                </label>
              </div>

              {showCTAButton && (
                <>
                  <div className="property-group">
                    <label>Button Text</label>
                    <input
                      type="text"
                      value={ctaButtonText}
                      onChange={(e) => updateData('configuration.content.ctaButton.text', e.target.value)}
                      className="property-input"
                      placeholder="Learn More"
                    />
                  </div>

                  <div className="property-group">
                    <label>Button Color</label>
                    <div className="color-picker-group">
                      <input
                        type="color"
                        value={ctaButtonColor}
                        onChange={(e) => updateData('configuration.content.ctaButton.color', e.target.value)}
                        className="property-color-picker"
                      />
                      <input
                        type="text"
                        value={ctaButtonColor}
                        onChange={(e) => updateData('configuration.content.ctaButton.color', e.target.value)}
                        className="property-input color-input"
                        placeholder="#10b981"
                      />
                    </div>
                  </div>

                  <div className="property-group">
                    <label>Button URL</label>
                    <input
                      type="text"
                      value={ctaButtonUrl}
                      onChange={(e) => updateData('configuration.content.ctaButton.url', e.target.value)}
                      className="property-input"
                      placeholder="https://example.com"
                    />
                  </div>
                </>
              )}
            </>
          )}

          {contentType === 'poll' && (
            <>
              {/* Poll Configuration */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Poll Configuration</label>

                <div className="property-group">
                  <label>Poll Heading</label>
                  <input
                    type="text"
                    value={pollHeading}
                    onChange={(e) => updateData('configuration.content.poll.heading', e.target.value)}
                    className="property-input"
                    placeholder="Santa's checking his list"
                  />
                </div>

                <div className="property-group">
                  <label>Poll Question</label>
                  <textarea
                    value={pollQuestion}
                    onChange={(e) => updateData('configuration.content.poll.question', e.target.value)}
                    className="property-input"
                    placeholder="Want to see if your child is on the nice list or Naughty list?"
                    rows={2}
                  />
                </div>

                <div className="property-group">
                  <label>Poll Options (2 options for left/right buttons)</label>
                  {pollOptions.map((option, index) => (
                    <div key={index} className="poll-question-group">
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...pollOptions];
                          newOptions[index] = e.target.value;
                          updateData('configuration.content.poll.options', newOptions);
                        }}
                        className="property-input"
                        placeholder={index === 0 ? "Press Left for Nice List" : "Press Right for Naughty List"}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Poll Background Image */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Poll Background Image</label>
                <div className="property-group">
                  <label>Background Image URL</label>
                  <input
                    type="text"
                    value={pollBackgroundImage && !pollBackgroundImage.startsWith('data:') ? pollBackgroundImage : ''}
                    onChange={(e) => updateData('configuration.content.poll.backgroundImage', e.target.value)}
                    className="property-input"
                    placeholder="Enter background image URL"
                  />
                </div>
                <div className="property-group">
                  <label>Upload Background Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePollBackgroundUpload}
                    className="property-file-input"
                  />
                  {pollBackgroundImageUploaded && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#10b981' }}>
                      ✓ Background image uploaded
                    </div>
                  )}
                </div>
              </div>

              {/* QR Code Configuration */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>QR Code (After Button Click)</label>

                <div className="property-group">
                  <label>QR Code Text</label>
                  <input
                    type="text"
                    value={qrCodeText}
                    onChange={(e) => updateData('configuration.content.poll.qrCode.text', e.target.value)}
                    className="property-input"
                    placeholder="Send your child a custom letter from Santa"
                  />
                </div>

                <div className="property-group">
                  <label>QR Code Subtext</label>
                  <input
                    type="text"
                    value={qrCodeSubtext}
                    onChange={(e) => updateData('configuration.content.poll.qrCode.subtext', e.target.value)}
                    className="property-input"
                    placeholder="Scan Here"
                  />
                </div>

                <div className="property-group">
                  <label>QR Code Image URL</label>
                  <input
                    type="text"
                    value={qrCodeUrl && !qrCodeUrl.startsWith('data:') ? qrCodeUrl : ''}
                    onChange={(e) => updateData('configuration.content.poll.qrCode.url', e.target.value)}
                    className="property-input"
                    placeholder="Enter QR code image URL"
                  />
                </div>

                <div className="property-group">
                  <label>Upload QR Code</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQRCodeUpload}
                    className="property-file-input"
                  />
                  {qrCodeUploaded && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#10b981' }}>
                      ✓ QR code uploaded
                    </div>
                  )}
                </div>

                <div className="property-group">
                  <label>Branding Text</label>
                  <input
                    type="text"
                    value={qrCodeBranding}
                    onChange={(e) => updateData('configuration.content.poll.qrCode.branding', e.target.value)}
                    className="property-input"
                    placeholder="Brought to you by PackageFromSanta.com"
                  />
                </div>
              </div>

              {/* QR Code Background Image */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>QR Code Background Image</label>
                <div className="property-group">
                  <label>Background Image URL</label>
                  <input
                    type="text"
                    value={qrBackgroundImage && !qrBackgroundImage.startsWith('data:') ? qrBackgroundImage : ''}
                    onChange={(e) => updateData('configuration.content.poll.qrBackgroundImage', e.target.value)}
                    className="property-input"
                    placeholder="Enter QR code background image URL"
                  />
                </div>
                <div className="property-group">
                  <label>Upload Background Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleQRBackgroundUpload}
                    className="property-file-input"
                  />
                  {qrBackgroundImageUploaded && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#10b981' }}>
                      ✓ QR background image uploaded
                    </div>
                  )}
                </div>
              </div>

            </>
          )}

          <div className="property-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={showCloseButton}
                onChange={(e) => updateData('configuration.content.showCloseButton', e.target.checked)}
              />
              <span>Show Close Button</span>
            </label>
          </div>

          {showCloseButton && (
            <div className="property-group">
              <label>Close Button Position</label>
              <select
                value={closeButtonPosition}
                onChange={(e) => updateData('configuration.content.closeButtonPosition', e.target.value)}
                className="property-select"
              >
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Time Triggers Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsVastOpen(!isVastOpen)}>
          <h3>Time Triggers</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isVastOpen ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isVastOpen ? 'open' : ''}`}>
          <div className="property-group">
            <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Ad Display Triggers</label>
            <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '1rem' }}>
              Configure when the full-page ad should appear. Video will pause at each trigger time, show the ad for the specified duration, then resume.
            </p>

            {timeTriggers.map((trigger, index) => (
              <div key={index} style={{
                marginBottom: '1rem',
                padding: '1rem',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                backgroundColor: '#f9fafb'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <label style={{ fontWeight: 500 }}>Trigger {index + 1}</label>
                  <button
                    onClick={() => {
                      const newTriggers = timeTriggers.filter((_, i) => i !== index);
                      updateData('configuration.vast.display.timeTriggers', newTriggers);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    Remove
                  </button>
                </div>

                <div className="property-group">
                  <label>Trigger Time</label>
                  <input
                    type="text"
                    value={trigger.triggerTime || ''}
                    onChange={(e) => {
                      let value = e.target.value;
                      value = value.replace(/[^\d:]/g, '');
                      if (value.length > 8) value = value.slice(0, 8);
                      const newTriggers = [...timeTriggers];
                      newTriggers[index] = { ...trigger, triggerTime: value };
                      updateData('configuration.vast.display.timeTriggers', newTriggers);
                    }}
                    placeholder="00:01:00"
                    className="property-input"
                    pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
                  />
                  <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
                    Format: HH:MM:SS (e.g., 00:01:00 for 1 minute)
                  </span>
                </div>

                <div className="property-group">
                  <label>Display Duration (seconds)</label>
                  <input
                    type="number"
                    value={trigger.duration || 15}
                    onChange={(e) => {
                      const newTriggers = [...timeTriggers];
                      newTriggers[index] = { ...trigger, duration: Number(e.target.value) || 15 };
                      updateData('configuration.vast.display.timeTriggers', newTriggers);
                    }}
                    min="1"
                    max="300"
                    className="property-input"
                  />
                  <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
                    How long the ad should be displayed (default: 15 seconds)
                  </span>
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                const newTriggers = [...timeTriggers, { triggerTime: '00:01:00', duration: 15 }];
                updateData('configuration.vast.display.timeTriggers', newTriggers);
              }}
              style={{
                width: '100%',
                padding: '0.5rem',
                background: '#6366f1',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.875rem',
                marginTop: '0.5rem'
              }}
            >
              + Add Time Trigger
            </button>
          </div>
        </div>
      </div>

      {/* Animation Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsAnimationOpen(!isAnimationOpen)}>
          <h3>Animation</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isAnimationOpen ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isAnimationOpen ? 'open' : ''}`}>
          <div className="property-group">
            <label>Animation Type</label>
            <select
              value={animationType}
              onChange={(e) => updateData('configuration.animation.type', e.target.value)}
              className="property-select"
            >
              <option value="fade">Fade In</option>
              <option value="scale">Scale Up</option>
              <option value="slide-down">Slide Down</option>
              <option value="zoom">Zoom In</option>
            </select>
          </div>

          <div className="property-group">
            <label>Duration: {animationDuration}s</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={animationDuration}
              onChange={(e) => updateData('configuration.animation.duration', Number(e.target.value))}
              className="property-slider"
            />
          </div>
        </div>
      </div>

      {/* Behavior Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsBehaviorOpen(!isBehaviorOpen)}>
          <h3>Behavior</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isBehaviorOpen ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isBehaviorOpen ? 'open' : ''}`}>
          <div className="property-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={dismissOnClick}
                onChange={(e) => updateData('configuration.behavior.dismissOnClick', e.target.checked)}
              />
              <span>Dismiss on Background Click</span>
            </label>
          </div>

          <div className="property-group">
            <label>Auto Dismiss Delay: {dismissDelay}s</label>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={dismissDelay}
              onChange={(e) => updateData('configuration.behavior.dismissDelay', Number(e.target.value))}
              className="property-slider"
            />
            <small className="property-hint">0 = No auto dismiss</small>
          </div>

          {dismissDelay > 0 && (
            <div className="property-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={showCountdown}
                  onChange={(e) => updateData('configuration.behavior.showCountdown', e.target.checked)}
                />
                <span>Show Countdown Timer</span>
              </label>
            </div>
          )}
        </div>
      </div>
    </>
  );

  const canvasPreview = (
    <div className={`full-page-ad-preview animation-${animationType}`}>
      {contentType === 'poll' ? (
        <>
          {/* Poll State */}
          {!showQRCode ? (
            <div
              className="full-page-ad-overlay"
              style={{
                position: 'relative',
                minHeight: '600px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              {/* Background layer with blur */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: pollBackgroundImageUploaded || pollBackgroundImage ? `url(${pollBackgroundImageUploaded || pollBackgroundImage})` : 'none',
                backgroundColor: pollBackgroundImageUploaded || pollBackgroundImage ? 'transparent' : backgroundColor,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: (pollBackgroundImageUploaded || pollBackgroundImage) ? 'blur(2px)' : 'none',
                opacity: overlayOpacity,
                zIndex: 0
              }} />
              {/* Content layer without blur */}
              <div style={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
              {/* Logo/Title at top (matching second image exactly) */}
              <div style={{
                position: 'absolute',
                top: '40px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                zIndex: 10002
              }}>
                {/* Gift box icon */}
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                  borderRadius: '4px',
                  position: 'relative',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
                }}>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '20px', height: '20px', border: '2px solid white', borderRadius: '2px' }}></div>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '30px', height: '4px', background: 'white', borderRadius: '2px' }}></div>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(90deg)', width: '30px', height: '4px', background: 'white', borderRadius: '2px' }}></div>
                  {/* Stars above gift */}
                  <div style={{ position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '4px' }}>
                    <span style={{ color: 'white', fontSize: '12px' }}>★</span>
                    <span style={{ color: 'white', fontSize: '12px' }}>★</span>
                    <span style={{ color: 'white', fontSize: '12px' }}>★</span>
                  </div>
                </div>
                {/* Text next to gift */}
                <div style={{ display: 'flex', flexDirection: 'column', color: 'white', fontFamily: 'Arial, sans-serif' }}>
                  <span style={{ fontSize: '18px', fontWeight: 600 }}>PackageFrom</span>
                  <span style={{ fontSize: '28px', fontWeight: 700, color: '#10b981', fontStyle: 'italic', marginTop: '-4px' }}>Santa</span>
                  <span style={{ fontSize: '20px', fontWeight: 600, color: '#10b981', fontStyle: 'italic', marginTop: '-6px' }}>
                    Christmas Plus<span style={{ fontSize: '14px', color: 'white', marginLeft: '4px' }}>.com</span>
                  </span>
                </div>
              </div>

              {showCloseButton && (
                <button className={`full-page-close-btn ${closeButtonPosition}`} style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10003 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              )}

                {/* Content container with gradient border (matching second image) */}
                <div style={{
                  maxWidth: '900px',
                  width: '85%',
                  textAlign: 'center',
                  color: 'white',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '2px solid',
                  borderImage: 'linear-gradient(135deg, #32ffe8, #1e293b) 1',
                  borderRadius: '12px',
                  padding: '40px 30px',
                  backdropFilter: 'blur(4px)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                }}>
                {pollHeading && (
                  <h2 style={{
                    fontSize: '1.8rem',
                    marginBottom: '1.5rem',
                    color: 'white',
                    fontWeight: 500,
                    fontFamily: 'Arial, sans-serif'
                  }}>
                    {pollHeading || "Santa's Checking His List..."}
                  </h2>
                )}
                {pollQuestion && (
                  <p style={{
                    fontSize: '1.3rem',
                    marginBottom: '2.5rem',
                    color: 'white',
                    fontWeight: 400,
                    lineHeight: 1.5,
                    fontFamily: 'Arial, sans-serif'
                  }}>
                    {pollQuestion || "Want to see if your child is on the Nice List or Naughty List?"}
                  </p>
                )}
                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                  {pollOptions.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => setShowQRCode(true)}
                      style={index === 0 ? {
                        padding: '1.2rem 2.5rem',
                        fontSize: '1.1rem',
                        border: '2px solid #32ffe8',
                        background: 'linear-gradient(135deg, #374151, #1f2937)',
                        color: 'white',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        minWidth: '240px',
                        fontWeight: 500,
                        fontFamily: 'Arial, sans-serif',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
                      } : {
                        padding: '1.2rem 2.5rem',
                        fontSize: '1.1rem',
                        border: '2px solid #0d9488',
                        background: 'linear-gradient(135deg, #32ffe8, #14b8a6)',
                        color: 'white',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        minWidth: '240px',
                        fontWeight: 600,
                        fontFamily: 'Arial, sans-serif',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 12px rgba(50, 255, 232, 0.4)'
                      }}
                    >
                      {option || (index === 0 ? 'Press Left for Nice List' : 'Press Right for Naughty List')}
                    </button>
                  ))}
                </div>
                </div>
              </div>
            </div>
          ) : (
            /* QR Code State */
            <div
              className="full-page-ad-overlay"
              style={{
                position: 'relative',
                minHeight: '600px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden'
              }}
            >
              {/* Background layer with blur */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundImage: qrBackgroundImageUploaded || qrBackgroundImage ? `url(${qrBackgroundImageUploaded || qrBackgroundImage})` : 'none',
                backgroundColor: qrBackgroundImageUploaded || qrBackgroundImage ? 'transparent' : backgroundColor,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: (qrBackgroundImageUploaded || qrBackgroundImage) ? 'blur(2px)' : 'none',
                opacity: overlayOpacity,
                zIndex: 0
              }} />
              {/* Content layer without blur */}
              <div style={{
                position: 'relative',
                zIndex: 1,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {showCloseButton && (
                  <button className={`full-page-close-btn ${closeButtonPosition}`} onClick={() => setShowQRCode(false)} style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10003 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                )}
                <div style={{ textAlign: 'center', padding: '2rem', maxWidth: '600px', width: '90%' }}>
                  <p className="qr-code-text" style={{ color: 'white', fontSize: '1.5rem', marginBottom: '1rem', fontWeight: 500 }}>
                    {qrCodeText}
                  </p>
                  <p className="qr-code-subtext" style={{ color: 'white', fontSize: '1.2rem', marginBottom: '1.5rem' }}>
                    {qrCodeSubtext}
                  </p>
                  {qrCodeUploaded || qrCodeUrl ? (
                    <img
                      src={qrCodeUploaded || qrCodeUrl}
                      alt="QR Code"
                      style={{ 
                        maxWidth: '300px', 
                        width: '100%',
                        height: 'auto',
                        margin: '0 auto 1rem', 
                        display: 'block',
                        imageRendering: 'crisp-edges',
                        imageRendering: '-webkit-optimize-contrast'
                      }}
                    />
                  ) : (
                    <div style={{ width: '300px', height: '300px', margin: '0 auto 1rem', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px' }}>
                      <p style={{ color: 'white' }}>Upload QR code</p>
                    </div>
                  )}
                  <p className="qr-code-branding" style={{ color: 'white', fontSize: '0.9rem', marginTop: '1rem' }}>
                    {qrCodeBranding}
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div
            className="full-page-ad-overlay"
            style={{
              backgroundColor: backgroundColor,
              opacity: overlayOpacity,
              animationDuration: `${animationDuration}s`
            }}
          />

          <div className="full-page-ad-content">
            {showCloseButton && (
              <button className={`full-page-close-btn ${closeButtonPosition}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}

            <div className="full-page-ad-inner">
              {(uploadedContent || mediaSource) && (
                <div className="full-page-media">
                  {contentType === 'image' ? (
                    <img
                      src={uploadedContent || mediaSource}
                      alt="Full page ad"
                      className="full-page-media-item"
                    />
                  ) : (
                    <video
                      src={uploadedContent || mediaSource}
                      className="full-page-media-item"
                      autoPlay
                      loop
                      muted
                    />
                  )}
                </div>
              )}

              <div className="full-page-text-content">
                {headline && (
                  <h1 className="full-page-headline">{headline}</h1>
                )}

                {description && (
                  <p className="full-page-description">{description}</p>
                )}

                {showCTAButton && (
                  <button
                    className="full-page-cta-button"
                    style={{ backgroundColor: ctaButtonColor }}
                  >
                    {ctaButtonText}
                  </button>
                )}
              </div>

              {dismissDelay > 0 && showCountdown && (
                <div className="full-page-countdown">
                  Closing in {dismissDelay}s
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Return based on section prop
  if (section === 'properties') {
    return propertiesPanel;
  }
  return canvasPreview;
}

export default FullPageAdEditor;
