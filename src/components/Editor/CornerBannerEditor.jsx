import React, { useState } from 'react';
import './CornerBannerEditor.css';

function CornerBannerEditor({ section, data, setData }) {
  // UI state (not persisted)
  const [isLayoutOpen, setIsLayoutOpen] = useState(true);
  const [isContentOpen, setIsContentOpen] = useState(false);
  const [isVastOpen, setIsVastOpen] = useState(false);
  const [isAnimationOpen, setIsAnimationOpen] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false); // For preview transition

  // Extract values from nested data structure
  const layout = data?.configuration?.layout || {};
  const content = data?.configuration?.content || {};
  const animation = data?.configuration?.animation || {};
  const behavior = data?.configuration?.behavior || {};
  const vast = data?.configuration?.vast || {};
  const vastDisplay = vast?.display || {};

  const cornerPosition = layout.position || 'bottom-left';
  const bannerWidth = layout.dimensions?.width || 600;
  const bannerHeight = layout.dimensions?.height || 250;
  
  // Modular style system
  const bannerStyle = content.style || 'standard'; // 'standard', 'split-interactive', or 'kitchen'

  // For split-interactive style
  const santaImage = content.santaImage || {};
  const santaImageUrl = santaImage.url || santaImage.uploadedMedia || '';
  const santaImageUploaded = santaImage.uploadedMedia || null;
  const santaImageWidth = santaImage.width || 400;
  const santaImageMaxHeight = santaImage.maxHeight || 550;

  const poll = content.poll || {};
  const pollWidth = poll.width || 900;
  const pollHeight = poll.height || 500;
  const pollHeading = poll.heading || "Santa's checking his list";
  const pollQuestion = poll.question || "Want to see if your child is on the nice list or Naughty list?";
  const leftButtonText = poll.leftButtonText || "Press Left for Nice List";
  const rightButtonText = poll.rightButtonText || "Press Right for Naughty List";

  // QR Code (shown after button click)
  const qrCode = poll.qrCode || {};
  const qrCodeUrl = qrCode.url || qrCode.uploadedMedia || '';
  const qrCodeUploaded = qrCode.uploadedMedia || null;
  const qrCodeText = qrCode.text || "Send your child a custom letter from Santa";
  const qrCodeSubtext = qrCode.subtext || "Scan Here";
  const qrCodeBranding = qrCode.branding || "Brought to you by PackageFromSanta.com";
  const qrDisplayDurationSeconds = poll.qrDisplayDurationSeconds || 40;

  // For standard style
  const contentType = content.type || 'image';
  const backgroundColor = content.backgroundColor || '#6366f1';
  const uploadedContent = content.uploadedMedia || null;
  const imageSource = content.mediaSource || '';
  const showButton = content.showButton || false;
  const redirectionUrl = content.redirectionUrl || '';
  const pollQuestionStandard = content.pollQuestion || '';
  const pollOptions = content.pollOptions || ['', '', '', ''];
  
  const animationType = animation.type || 'slide';
  const animationDuration = animation.duration || 0.5;
  const showCloseButton = behavior.showCloseButton !== false;

  // VAST display timing
  const startOffset = vastDisplay.startOffset || '00:00:03';
  const endOffset = vastDisplay.endOffset || '00:00:13';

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

  // Handle style change
  const handleStyleChange = (newStyle) => {
    const newContent = { style: newStyle };

    if (newStyle === 'split-interactive' || newStyle === 'kitchen') {
      // Initialize interactive corner-banner structure
      newContent.santaImage = content.santaImage || { url: '', uploadedMedia: null };
      newContent.poll = content.poll || {
        heading:
          newStyle === 'kitchen'
            ? "What's your holiday kitchen vibe this year?"
            : "Santa's checking his list",
        question:
          newStyle === 'kitchen'
            ? 'Pick the option that best matches your kitchen vibe.'
            : "Want to see if your child is on the nice list or Naughty list?",
        leftButtonText:
          newStyle === 'kitchen'
            ? 'Press Left for Cozy cooking nights'
            : 'Press Left for Nice List',
        rightButtonText:
          newStyle === 'kitchen'
            ? 'Press Right for Hosting & showing off'
            : 'Press Right for Naughty List',
        qrCode: {
          text:
            newStyle === 'kitchen'
              ? 'Save up to 35% for the Holidays'
              : 'Send your child a custom letter from Santa',
          subtext: 'Scan Here',
          branding:
            newStyle === 'kitchen'
              ? 'Brought to you by fromourplace.com'
              : 'Brought to you by PackageFromSanta.com',
          url: '',
          uploadedMedia: null
        }
      };
    } else {
      // Standard style
      newContent.type = content.type || 'image';
      newContent.mediaSource = content.mediaSource || '';
      newContent.uploadedMedia = content.uploadedMedia || null;
      newContent.showButton = content.showButton || false;
      newContent.redirectionUrl = content.redirectionUrl || '';
    }

    updateData('configuration.content', newContent);
  };

  const handleSantaImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Hero image must be an image file');
        return;
      }

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert('File size must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        updateData('configuration.content.santaImage.uploadedMedia', event.target?.result);
        updateData('configuration.content.santaImage.fileName', file.name);
        updateData('configuration.content.santaImage.fileType', file.type);
        updateData('configuration.content.santaImage.fileSize', file.size);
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
        updateData('configuration.content.poll.qrCode.fileType', file.type);
        updateData('configuration.content.poll.qrCode.fileSize', file.size);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContentUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        alert('Please upload an image or video file');
        return;
      }

      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        updateData('configuration.content.uploadedMedia', event.target?.result);
        updateData('configuration.content.fileName', file.name);
        updateData('configuration.content.fileType', file.type);
        updateData('configuration.content.fileSize', file.size);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContentTypeChange = (newType) => {
    const newContent = { ...content, type: newType };
    
    if (newType === 'poll') {
      newContent.backgroundColor = content.backgroundColor || '#6366f1';
      newContent.pollQuestion = content.pollQuestion || '';
      newContent.pollOptions = content.pollOptions || ['', '', '', ''];
    } else {
      newContent.mediaSource = content.mediaSource || '';
      newContent.uploadedMedia = content.uploadedMedia || null;
      newContent.showButton = content.showButton || false;
      newContent.redirectionUrl = content.redirectionUrl || '';
    }
    
    updateData('configuration.content', newContent);
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      updateData('configuration.content.pollOptions', [...pollOptions, '']);
    }
  };

  const handlePollOptionChange = (index, value) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    updateData('configuration.content.pollOptions', newOptions);
  };

  const handleRemovePollOption = (index) => {
    if (pollOptions.length > 2) {
      const newOptions = pollOptions.filter((_, i) => i !== index);
      updateData('configuration.content.pollOptions', newOptions);
    }
  };

  const propertiesPanel = (
    <>
      {/* Layout Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsLayoutOpen(!isLayoutOpen)}>
          <h3>Layout</h3>
          <svg 
            width="16" 
            height="16" 
            viewBox="0 0 16 16" 
            fill="none"
            className={`accordion-icon ${isLayoutOpen ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isLayoutOpen ? 'open' : ''}`}>
          <div className="property-group">
            <label>Banner Style</label>
            <select
              value={bannerStyle}
              onChange={(e) => handleStyleChange(e.target.value)}
              className="property-select"
            >
              <option value="standard">Standard</option>
              <option value="split-interactive">Split Interactive (Santa + Poll)</option>
              <option value="kitchen">Kitchen (Hero Image + Poll + QR)</option>
            </select>
            <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.5rem' }}>
              {bannerStyle === 'split-interactive'
                ? 'Santa image on left, interactive poll with QR code on right'
                : bannerStyle === 'kitchen'
                  ? 'Hero image on top with poll buttons and QR code overlay'
                : 'Standard corner banner with single content'}
            </p>
          </div>

          <div className="property-group">
            <label>Corner Position</label>
            <div className="corner-position-grid">
              <button 
                className={`corner-position-btn ${cornerPosition === 'bottom-left' ? 'active' : ''}`}
                onClick={() => updateData('configuration.layout.position', 'bottom-left')}
                title="Bottom Left"
              >
                <div className="corner-position-visual bottom-left"></div>
              </button>
              <button 
                className={`corner-position-btn ${cornerPosition === 'bottom-right' ? 'active' : ''}`}
                onClick={() => updateData('configuration.layout.position', 'bottom-right')}
                title="Bottom Right"
              >
                <div className="corner-position-visual bottom-right"></div>
              </button>
            </div>
          </div>

          <div className="property-group">
            <label>Width: {bannerWidth}px</label>
            <input 
              type="range" 
              min="400"
              max="800"
              value={bannerWidth}
              onChange={(e) => updateData('configuration.layout.dimensions.width', Number(e.target.value))}
              className="property-slider"
            />
          </div>

          <div className="property-group">
            <label>Height: {bannerHeight}px</label>
            <input 
              type="range" 
              min="200"
              max="400" 
              value={bannerHeight}
              onChange={(e) => updateData('configuration.layout.dimensions.height', Number(e.target.value))}
              className="property-slider"
            />
          </div>
        </div>
      </div>

      {/* VAST Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsVastOpen(!isVastOpen)}>
          <h3>VAST Display Timing</h3>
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
            <label>Start Offset</label>
            <input
              type="text"
              value={startOffset}
              onChange={(e) => {
                let value = e.target.value;
                // Auto-format to HH:MM:SS
                value = value.replace(/[^\d:]/g, '');
                if (value.length > 8) value = value.slice(0, 8);
                updateData('configuration.vast.display.startOffset', value || '00:00:03');
              }}
              placeholder="00:00:03"
              className="property-input"
              pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
            />
            <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
              Format: HH:MM:SS (e.g., 00:00:03)
            </span>
          </div>
          <div className="property-group">
            <label>End Offset</label>
            <input
              type="text"
              value={endOffset}
              onChange={(e) => {
                let value = e.target.value;
                // Auto-format to HH:MM:SS
                value = value.replace(/[^\d:]/g, '');
                if (value.length > 8) value = value.slice(0, 8);
                updateData('configuration.vast.display.endOffset', value || '00:00:13');
              }}
              placeholder="00:00:13"
              className="property-input"
              pattern="[0-9]{2}:[0-9]{2}:[0-9]{2}"
            />
            <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
              Format: HH:MM:SS (e.g., 00:00:13)
            </span>
          </div>
        </div>
      </div>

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
          {bannerStyle === 'split-interactive' || bannerStyle === 'kitchen' ? (
            <>
              {/* Hero Image (Santa or Kitchen hero) */}
              <div className="property-group">
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Hero Image</label>
                <input
                  type="text"
                  value={santaImageUrl && !santaImageUrl.startsWith('data:') ? santaImageUrl : ''}
                  onChange={(e) => updateData('configuration.content.santaImage.url', e.target.value)}
                  className="property-input"
                  placeholder="Enter Santa image URL"
                />
              </div>

              <div className="property-group">
                <label>Upload Hero Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSantaImageUpload}
                  className="property-file-input"
                />
                {santaImageUploaded && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#10b981' }}>
                    ✓ Image uploaded
                  </div>
                )}
              </div>

              {/* Hero Image Size Configuration */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Hero Image Size</label>

                <div className="property-group">
                  <label>Width: {santaImageWidth}px</label>
                  <input
                    type="range"
                    min="200"
                    max="800"
                    value={santaImageWidth}
                    onChange={(e) => updateData('configuration.content.santaImage.width', Number(e.target.value))}
                    className="property-slider"
                  />
                </div>

                <div className="property-group">
                  <label>Max Height: {santaImageMaxHeight}px</label>
                  <input
                    type="range"
                    min="300"
                    max="800"
                    value={santaImageMaxHeight}
                    onChange={(e) => updateData('configuration.content.santaImage.maxHeight', Number(e.target.value))}
                    className="property-slider"
                  />
                </div>
              </div>

              {/* Poll Configuration (Right Side) */}
              <div className="property-group" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Poll (Right Side)</label>

                <div className="property-group">
                  <label>Heading</label>
                  <input
                    type="text"
                    value={pollHeading}
                    onChange={(e) => updateData('configuration.content.poll.heading', e.target.value)}
                    className="property-input"
                    placeholder="Santa's checking his list"
                  />
                </div>

                <div className="property-group">
                  <label>Question</label>
                  <textarea
                    value={pollQuestion}
                    onChange={(e) => updateData('configuration.content.poll.question', e.target.value)}
                    className="property-input"
                    placeholder="Want to see if your child is on the nice list or Naughty list?"
                    rows={2}
                  />
                </div>

                <div className="property-group">
                  <label>Left Button Text</label>
                  <input
                    type="text"
                    value={leftButtonText}
                    onChange={(e) => updateData('configuration.content.poll.leftButtonText', e.target.value)}
                    className="property-input"
                    placeholder="Press Left for Nice List"
                  />
                </div>

                <div className="property-group">
                  <label>Right Button Text</label>
                  <input
                    type="text"
                    value={rightButtonText}
                    onChange={(e) => updateData('configuration.content.poll.rightButtonText', e.target.value)}
                    className="property-input"
                    placeholder="Press Right for Naughty List"
                  />
                </div>
              </div>

              {/* Poll Size Configuration */}
              <div className="property-group" style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <label style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Poll Container Size</label>

                <div className="property-group">
                  <label>Width: {pollWidth}px</label>
                  <input
                    type="range"
                    min="400"
                    max="1200"
                    value={pollWidth}
                    onChange={(e) => updateData('configuration.content.poll.width', Number(e.target.value))}
                    className="property-slider"
                  />
                </div>

                <div className="property-group">
                  <label>Height: {pollHeight}px</label>
                  <input
                    type="range"
                    min="300"
                    max="700"
                    value={pollHeight}
                    onChange={(e) => updateData('configuration.content.poll.height', Number(e.target.value))}
                    className="property-slider"
                  />
                </div>
              </div>

              {/* QR Code Configuration */}
              <div className="property-group" style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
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

                <div className="property-group">
                  <label>Hide Banner After QR (seconds)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={qrDisplayDurationSeconds}
                    onChange={(e) => {
                      const value = parseInt(e.target.value, 10);
                      updateData('configuration.content.poll.qrDisplayDurationSeconds', Number.isNaN(value) ? 40 : Math.max(0, value));
                    }}
                    className="property-input"
                  />
                  <span style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem', display: 'block' }}>
                    After showing the QR code, hide the entire corner banner after this many seconds (0 = never auto-hide).
                  </span>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Standard Style Content */}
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
                  value={imageSource}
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

              <div className="property-group">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={showButton}
                    onChange={(e) => updateData('configuration.content.showButton', e.target.checked)}
                  />
                  <span>Show Button</span>
                </label>
              </div>

              {showButton && (
                <div className="property-group">
                  <label>Redirection URL</label>
                  <input 
                    type="text" 
                    value={redirectionUrl}
                    onChange={(e) => updateData('configuration.content.redirectionUrl', e.target.value)}
                    className="property-input"
                    placeholder="https://example.com"
                  />
                </div>
              )}
            </>
          )}

          {contentType === 'poll' && (
            <>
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
                    placeholder="#6366f1"
                  />
                </div>
              </div>

              <div className="property-group">
                <label>Poll Question</label>
                <input 
                  type="text" 
                      value={pollQuestionStandard}
                  onChange={(e) => updateData('configuration.content.pollQuestion', e.target.value)}
                  className="property-input"
                  placeholder="What's your favorite...?"
                />
              </div>

              <div className="property-group">
                <label>Poll Options</label>
                {pollOptions.map((option, index) => (
                  <div key={index} className="poll-question-group">
                    <input 
                      type="text" 
                      value={option}
                      onChange={(e) => handlePollOptionChange(index, e.target.value)}
                      className="property-input"
                      placeholder={`Option ${index + 1}`}
                    />
                    {pollOptions.length > 2 && (
                      <button
                        className="btn-remove-question"
                        onClick={() => handleRemovePollOption(index)}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
                <button className="btn-add-question" onClick={handleAddPollOption}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Add Option
                </button>
              </div>
                </>
              )}
            </>
          )}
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
              <option value="slide">Slide In</option>
              <option value="fade">Fade In</option>
              <option value="scale">Scale Up</option>
            </select>
          </div>

          <div className="property-group">
            <label>Duration: {animationDuration}s</label>
            <input 
              type="range" 
              min="0.2" 
              max="2" 
              step="0.1"
              value={animationDuration}
              onChange={(e) => updateData('configuration.animation.duration', Number(e.target.value))}
              className="property-slider"
            />
          </div>

          <div className="property-group">
            <label className="checkbox-label">
              <input 
                type="checkbox" 
                checked={showCloseButton}
                onChange={(e) => updateData('configuration.behavior.showCloseButton', e.target.checked)}
              />
              <span>Show Close Button</span>
            </label>
          </div>
        </div>
      </div>
    </>
  );

  const canvasPreview = (
    <div className={`corner-banner-preview corner-${cornerPosition} animation-${animationType}`}>
      {/* Santa/Hero Image at Bottom Left Corner (only for classic split-interactive Santa variant) */}
      {bannerStyle === 'split-interactive' && (santaImageUploaded || santaImageUrl) && (
        <div className="santa-corner-image">
          <img
            src={santaImageUploaded || santaImageUrl}
            alt="Santa"
            className="santa-image-corner"
          />
        </div>
      )}

      <div 
        className={`corner-banner-container ${bannerStyle !== 'standard' ? 'split-interactive-style' : ''}`}
        style={{
          width: `${bannerWidth}px`,
          height: `${bannerHeight}px`,
          animationDuration: `${animationDuration}s`
        }}
      >
        {showCloseButton && (
          <button className="corner-banner-close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        {bannerStyle === 'split-interactive' ? (
          <div className="corner-banner-split-layout">
            {/* Right Side: Poll or QR Code */}
            <div className="corner-banner-right">
              {!showQRCode ? (
                // Poll View
                <div className="poll-interactive">
                  <h3 className="poll-heading">{pollHeading || "Santa's checking his list"}</h3>
                  <p className="poll-question">{pollQuestion || "Want to see if your child is on the nice list or Naughty list?"}</p>
                  <div className="poll-buttons">
                    <button
                      className="poll-button poll-button-left"
                      onClick={() => setShowQRCode(true)}
                    >
                      {leftButtonText || "Press Left for Nice List"}
                    </button>
                    <button
                      className="poll-button poll-button-right"
                      onClick={() => setShowQRCode(true)}
                    >
                      {rightButtonText || "Press Right for Naughty List"}
                    </button>
                  </div>
                </div>
              ) : (
                // QR Code View
                <div className="qr-code-view">
                  <p className="qr-code-text">{qrCodeText || "Send your child a custom letter from Santa"}</p>
                  <p className="qr-code-subtext">{qrCodeSubtext || "Scan Here"}</p>
                  {qrCodeUploaded || qrCodeUrl ? (
                    <img
                      src={qrCodeUploaded || qrCodeUrl}
                      alt="QR Code"
                      className="qr-code-image"
                    />
                  ) : (
                    <div className="qr-code-placeholder">
                      <div className="qr-code-grid"></div>
                      <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>Upload QR code</p>
                    </div>
                  )}
                  <p className="qr-code-branding">{qrCodeBranding || "Brought to you by PackageFromSanta.com"}</p>
                </div>
              )}
            </div>
          </div>
        ) : bannerStyle === 'kitchen' ? (
          <div className="corner-banner-kitchen-layout">
            {/* Hero image on top */}
            {(santaImageUploaded || santaImageUrl) && (
              <div className="kitchen-hero-image-wrapper">
                <img
                  src={santaImageUploaded || santaImageUrl}
                  alt="Kitchen hero"
                  className="kitchen-hero-image"
                />
              </div>
            )}

            {/* Poll / QR content stacked below hero image */}
            <div className="kitchen-content">
              {!showQRCode ? (
                <div className="kitchen-poll-view">
                  <h3 className="poll-heading">
                    {pollHeading || "What's your holiday kitchen vibe this year?"}
                  </h3>
                  <p className="poll-question">
                    {pollQuestion || 'Pick the option that best matches your kitchen vibe.'}
                  </p>
                  <div className="poll-buttons">
                    <button
                      className="poll-button poll-button-left"
                      onClick={() => setShowQRCode(true)}
                    >
                      {leftButtonText || 'Press Left for Cozy cooking nights'}
                    </button>
                    <button
                      className="poll-button poll-button-right"
                      onClick={() => setShowQRCode(true)}
                    >
                      {rightButtonText || 'Press Right for Hosting & showing off'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="qr-code-view">
                  <p className="qr-code-text">
                    {qrCodeText || 'Save up to 35% for the Holidays'}
                  </p>
                  <p className="qr-code-subtext">{qrCodeSubtext || 'Scan Here'}</p>
                  {qrCodeUploaded || qrCodeUrl ? (
                    <img
                      src={qrCodeUploaded || qrCodeUrl}
                      alt="QR Code"
                      className="qr-code-image"
                    />
                  ) : (
                    <div className="qr-code-placeholder">
                      <div className="qr-code-grid"></div>
                      <p style={{ fontSize: '0.75rem', color: '#666', margin: 0 }}>
                        Upload QR code
                      </p>
                    </div>
                  )}
                  <p className="qr-code-branding">
                    {qrCodeBranding || 'Brought to you by fromourplace.com'}
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          // Standard Style Preview
        <div className="corner-banner-content">
          {contentType === 'poll' ? (
            <div className="poll-content">
                <h3 className="poll-question">{pollQuestionStandard || 'Your poll question here?'}</h3>
              <div className="poll-options">
                {pollOptions.map((option, index) => (
                  <button key={index} className="poll-option">
                    {option || `Option ${index + 1}`}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {uploadedContent || imageSource ? (
                contentType === 'image' ? (
                  <img 
                    src={uploadedContent || imageSource} 
                    alt="Banner content" 
                    className="corner-banner-media" 
                  />
                ) : (
                  <video 
                    src={uploadedContent || imageSource} 
                    className="corner-banner-media" 
                    autoPlay 
                    loop 
                    muted 
                  />
                )
              ) : (
                <div className="corner-banner-placeholder">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                      <rect x="8" y="8" width="32" height="32" rx="2" stroke="currentColor" strokeWidth="2" />
                      <path d="M8 16h32M16 8v32" stroke="currentColor" strokeWidth="2" />
                  </svg>
                  <p>Upload or enter {contentType} source</p>
                </div>
              )}

              {showButton && (uploadedContent || imageSource) && (
                <div className="corner-banner-button">
                  <button className="action-button">Learn More</button>
                </div>
              )}
            </>
          )}
        </div>
        )}
      </div>
    </div>
  );

  // Return based on section prop
  if (section === 'properties') {
    return propertiesPanel;
  }
  return canvasPreview;
}

export default CornerBannerEditor;
