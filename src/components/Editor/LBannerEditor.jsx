import { useState, useEffect, useRef, useMemo } from 'react';

const PREVIEW_BASE_WIDTH = 1280;
const PREVIEW_BASE_HEIGHT = 1080;
const PREVIEW_MARGIN = 40;

function LBannerEditor({ section, data, setData, mainVideoUrl = '' }) {
  // Accordion states
  const [isLayoutOpen, setIsLayoutOpen] = useState(true);
  const [isSegment1Open, setIsSegment1Open] = useState(true);
  const [isSegment2Open, setIsSegment2Open] = useState(true);

  // Extract values from data prop or use defaults
  const layout = data?.configuration?.layout || {};
  const content = data?.configuration?.content || {};
  const animation = data?.configuration?.animation || {};
  const behavior = data?.configuration?.behavior || {};
  const interactiveHorizontal = data?.configuration?.interactiveHorizontal || {};
  const showBannersOnPause =
    behavior?.showBannersOnPause !== undefined
      ? behavior.showBannersOnPause
      : true;

  // Layout properties
  const mode = layout.mode || 'standard';
  const position = layout.position || 'left-bottom';

  // Handle both formats: dimensions object or segments array
  let dimensions;
  if (layout.dimensions) {
    // Legacy format: dimensions.segment1/segment2
    dimensions = layout.dimensions;
  } else if (layout.segments && Array.isArray(layout.segments)) {
    // New format: segments array - convert to dimensions object
    const seg1 = layout.segments[0] || {};
    const seg2 = layout.segments[1] || {};
    dimensions = {
      segment1: { width: seg1.width || 300, height: seg1.height || 150 },
      segment2: { width: seg2.width || 400, height: seg2.height || 150 }
    };
  } else {
    // Fallback default
    dimensions = {
      segment1: { width: 300, height: 150 },
      segment2: { width: 400, height: 150 }
    };
  }

  const layoutSegments = Array.isArray(layout.segments)
    ? layout.segments
    : [];
  const horizontalSegmentIndex = (() => {
    const idx = layoutSegments.findIndex(
      (segment) => segment.position === 'bottom'
    );
    return idx >= 0 ? idx : 1;
  })();
  const horizontalSegment = layoutSegments[horizontalSegmentIndex] || {};

  const segment1 = content.elements?.[0] || {};
  const segment2 = content.elements?.[1] || {};
  const defaultSegment1ButtonPos = { x: 60, y: 640, width: 140, height: 60 };
  const defaultSegment2ButtonPos = { x: 520, y: 780, width: 140, height: 50 };
  const defaultPollPosition = { x: 0, y: 0 };
  // Use useMemo to ensure position is reactive to changes
  const segment1ButtonPosition = useMemo(() => {
    return segment1?.button?.position || defaultSegment1ButtonPos;
  }, [segment1?.button?.position]);
  const segment2ButtonPosition = useMemo(() => {
    return segment2?.button?.position || defaultSegment2ButtonPos;
  }, [segment2?.button?.position]);
  const segment1PollPosition = useMemo(() => {
    return segment1?.pollPosition || defaultPollPosition;
  }, [segment1?.pollPosition]);
  const segment2PollPosition = useMemo(() => {
    return segment2?.pollPosition || defaultPollPosition;
  }, [segment2?.pollPosition]);
  const previewRef = useRef(null);
  const [previewScale, setPreviewScale] = useState({ x: 1, y: 1 });
  const [segment2VariantPreview, setSegment2VariantPreview] = useState(
    segment2?.defaultVariant || segment2?.variants?.[0]?.id || null
  );
  const interactiveCreatives = interactiveHorizontal?.creatives || [];
  const interactiveButtons = interactiveHorizontal?.buttons || {};

  const segment2MediaUrl =
    segment2?.variants?.length
      ? segment2.variants.find((v) => v.id === segment2VariantPreview)?.media?.url ||
      segment2.variants[0]?.media?.url ||
      segment2?.media?.url
      : segment2?.media?.url;

  useEffect(() => {
    const nextVariant =
      segment2?.defaultVariant ||
      (segment2?.variants && segment2.variants[0]?.id) ||
      null;
    setSegment2VariantPreview(nextVariant);
  }, [segment2?.defaultVariant, JSON.stringify(segment2?.variants || [])]);

  useEffect(() => {
    if (!previewRef.current) return;
    const node = previewRef.current;

    const updateScale = () => {
      if (!node) return;
      const width = node.clientWidth || PREVIEW_BASE_WIDTH;
      const height = node.clientHeight || PREVIEW_BASE_HEIGHT;
      setPreviewScale({
        x: width / PREVIEW_BASE_WIDTH,
        y: height / PREVIEW_BASE_HEIGHT,
      });
    };

    updateScale();

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateScale);
      resizeObserver.observe(node);
    }

    window.addEventListener('resize', updateScale);

    return () => {
      window.removeEventListener('resize', updateScale);
      resizeObserver?.disconnect();
    };
  }, [section]);

  const layoutPosition = layout.position || 'left-bottom';
  const isTopLayout = layoutPosition.includes('top');
  const isRightLayout = layoutPosition.includes('right');

  const verticalLayout = useMemo(() => {
    const width = dimensions.segment1.width || 300;
    const height = dimensions.segment1.height || 400;
    const x = isRightLayout
      ? PREVIEW_BASE_WIDTH - width - PREVIEW_MARGIN
      : PREVIEW_MARGIN;
    const y = isTopLayout ? PREVIEW_MARGIN : 260;
    return { x, y, width, height };
  }, [dimensions.segment1.width, dimensions.segment1.height, isRightLayout, isTopLayout]);

  const horizontalLayout = useMemo(() => {
    const height = dimensions.segment2.height || 150;
    const x =
      typeof horizontalSegment?.x === 'number'
        ? horizontalSegment.x
        : PREVIEW_MARGIN;
    const y = isTopLayout ? PREVIEW_MARGIN : 760;
    return { x, y, width: PREVIEW_BASE_WIDTH - PREVIEW_MARGIN * 2, height };
  }, [dimensions.segment2.height, horizontalSegment?.x, isTopLayout]);

  const stageButtons = useMemo(() => {
    const buttons = [];
    if (segment1?.button?.enabled) {
      const pos = segment1ButtonPosition || defaultSegment1ButtonPos;
      buttons.push({
        id: 'segment1-btn-preview',
        label: segment1.button.label || 'Click Here',
        color: segment1.button.backgroundColor || '#3b82f6',
        position: {
          x: pos.x ?? defaultSegment1ButtonPos.x,
          y: pos.y ?? defaultSegment1ButtonPos.y,
          width: pos.width || defaultSegment1ButtonPos.width,
          height: pos.height || defaultSegment1ButtonPos.height,
        },
      });
    }

    if (segment2?.button?.enabled) {
      const pos = segment2ButtonPosition || defaultSegment2ButtonPos;
      buttons.push({
        id: 'segment2-btn-preview',
        label: segment2.button.label || 'Click Here',
        color: segment2.button.backgroundColor || '#3b82f6',
        position: {
          x: pos.x ?? defaultSegment2ButtonPos.x,
          y: pos.y ?? defaultSegment2ButtonPos.y,
          width: pos.width || defaultSegment2ButtonPos.width,
          height: pos.height || defaultSegment2ButtonPos.height,
        },
      });
    }
    if (interactiveHorizontal?.enabled) {
      const leftPos = interactiveButtons?.left?.position || { x: 40, y: 900, width: 140, height: 50 };
      const rightPos = interactiveButtons?.right?.position || { x: 200, y: 900, width: 140, height: 50 };
      buttons.push({
        id: interactiveButtons?.leftId || 'segment2-nav-left',
        label: interactiveButtons?.left?.label || 'Left',
        color: '#0ea5e9',
        position: {
          x: leftPos.x,
          y: leftPos.y,
          width: leftPos.width,
          height: leftPos.height,
        },
      });
      buttons.push({
        id: interactiveButtons?.rightId || 'segment2-nav-right',
        label: interactiveButtons?.right?.label || 'Right',
        color: '#0ea5e9',
        position: {
          x: rightPos.x,
          y: rightPos.y,
          width: rightPos.width,
          height: rightPos.height,
        },
      });
    }
    return buttons;
  }, [
    segment1?.button?.enabled,
    segment1?.button?.label,
    segment1?.button?.backgroundColor,
    segment1ButtonPosition?.x,
    segment1ButtonPosition?.y,
    segment1ButtonPosition?.width,
    segment1ButtonPosition?.height,
    segment2?.button?.enabled,
    segment2?.button?.label,
    segment2?.button?.backgroundColor,
    segment2ButtonPosition?.x,
    segment2ButtonPosition?.y,
    segment2ButtonPosition?.width,
    segment2ButtonPosition?.height,
    interactiveButtons?.left,
    interactiveButtons?.right,
    interactiveButtons?.leftId,
    interactiveButtons?.rightId,
    interactiveHorizontal?.buttons,
    interactiveHorizontal?.enabled,
  ]);

  // Keep first creative aligned with the default horizontal image so server can swap back/forth
  useEffect(() => {
    if (!interactiveHorizontal?.enabled) return;
    const primaryUrl = segment2?.media?.url || '';
    if (!primaryUrl) return;
    setData((prev) => {
      const next = JSON.parse(JSON.stringify(prev || {}));
      const creatives = next?.configuration?.interactiveHorizontal?.creatives;
      if (!Array.isArray(creatives) || !creatives[0]) return prev;
      creatives[0].imageUrl = creatives[0].imageUrl || primaryUrl;
      return next;
    });
  }, [interactiveHorizontal?.enabled, segment2?.media?.url, setData]);

  const computeStageButtonStyle = (position) => ({
    left: `${position.x * previewScale.x}px`,
    top: `${position.y * previewScale.y}px`,
    width: `${position.width * previewScale.x}px`,
    height: `${position.height * previewScale.y}px`,
  });

  useEffect(() => {
    if (!segment2?.button?.enabled) return;
    const pos = segment2?.button?.position;
    if (!pos) return;
    const needsUpdate =
      pos.x === 420 &&
      pos.y === 780 &&
      pos.width === 180 &&
      pos.height === 60;
    if (!needsUpdate) return;

    setData((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const button =
        next?.configuration?.content?.elements?.[1]?.button;
      if (button?.position) {
        button.position.x = 520;
        button.position.y = 780;
        button.position.width = 140;
        button.position.height = 50;
      }
      return next;
    });
  }, [segment2?.button?.enabled, segment2?.button?.position, setData]);
  const segment2OffsetX = typeof horizontalSegment.x === 'number'
    ? horizontalSegment.x
    : (layout.dimensions?.segment2?.x ?? 40);

  // Helper function to update data
  const updateData = (path, value) => {
    if (!setData) return;

    setData(prev => {
      const newData = JSON.parse(JSON.stringify(prev)); // Deep clone

      // Special handling for dimension updates to update segments array
      if (path.startsWith('configuration.layout.dimensions.')) {
        const match = path.match(/dimensions\.(segment\d)\.(\w+)/);
        if (match) {
          const segmentIndex = match[1] === 'segment1' ? 0 : 1;
          const property = match[2]; // 'width' or 'height'

          // Update segments array if it exists
          if (newData.configuration?.layout?.segments) {
            if (!newData.configuration.layout.segments[segmentIndex]) {
              newData.configuration.layout.segments[segmentIndex] = {};
            }
            newData.configuration.layout.segments[segmentIndex][property] = value;
          }

          // Also update dimensions object if it exists (for backward compatibility)
          if (newData.configuration?.layout?.dimensions) {
            const segmentKey = match[1]; // 'segment1' or 'segment2'
            if (!newData.configuration.layout.dimensions[segmentKey]) {
              newData.configuration.layout.dimensions[segmentKey] = {};
            }
            newData.configuration.layout.dimensions[segmentKey][property] = value;
          }

          // If neither exists, create segments array (preferred format)
          if (!newData.configuration?.layout?.segments && !newData.configuration?.layout?.dimensions) {
            if (!newData.configuration.layout) {
              newData.configuration.layout = {};
            }
            if (!newData.configuration.layout.segments) {
              newData.configuration.layout.segments = [
                { id: 'segment1', width: 250, height: 400, position: 'left' },
                { id: 'segment2', width: 400, height: 120, position: 'bottom' }
              ];
            }
            if (!newData.configuration.layout.segments[segmentIndex]) {
              newData.configuration.layout.segments[segmentIndex] = {};
            }
            newData.configuration.layout.segments[segmentIndex][property] = value;
          }

          return newData;
        }
      }

      // Navigate to the path and set the value
      const keys = path.split('.');
      let current = newData;

      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        const nextKey = keys[i + 1];
        const isArrayIndex = !isNaN(key) && !isNaN(parseInt(key));
        const nextIsArrayIndex = nextKey && !isNaN(nextKey) && !isNaN(parseInt(nextKey));

        if (isArrayIndex) {
          const index = parseInt(key);
          // Current should be an array at this point
          if (!Array.isArray(current)) {
            // Convert to array if it's not (shouldn't happen, but handle it)
            const temp = current;
            current = Object.keys(temp).map(k => temp[k]);
          }
          // Ensure array has element at index
          if (!current[index]) {
            current[index] = {};
          }
          current = current[index];
        } else {
          // Regular object key
          if (!current[key]) {
            // Check if next key is a number to decide if we need an array
            if (nextIsArrayIndex) {
              current[key] = [];
            } else {
              current[key] = {};
            }
          }
          current = current[key];
        }
      }

      // Set the final value
      const lastKey = keys[keys.length - 1];
      const isLastArrayIndex = !isNaN(lastKey) && !isNaN(parseInt(lastKey));

      if (isLastArrayIndex && Array.isArray(current)) {
        current[parseInt(lastKey)] = value;
      } else {
        current[lastKey] = value;
      }

      return newData;
    });
  };

  const handleImageUpload = (segment, event) => {
    const file = event.target.files[0];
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
      reader.onloadend = () => {
        const segmentIndex = segment === 1 ? 0 : 1;
        // Store both the preview URL and file metadata
        updateData(`configuration.content.elements.${segmentIndex}.media.url`, reader.result);
        updateData(`configuration.content.elements.${segmentIndex}.media.fileName`, file.name);
        updateData(`configuration.content.elements.${segmentIndex}.media.fileType`, file.type);
        updateData(`configuration.content.elements.${segmentIndex}.media.fileSize`, file.size);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPollOption = (segment) => {
    const segmentIndex = segment === 1 ? 0 : 1;
    const currentOptions = content.elements?.[segmentIndex]?.pollOptions || [];
    const newOptions = [...currentOptions, ''];
    updateData(`configuration.content.elements.${segmentIndex}.pollOptions`, newOptions);
  };

  const handlePollOptionChange = (segment, index, value) => {
    const segmentIndex = segment === 1 ? 0 : 1;
    const currentOptions = content.elements?.[segmentIndex]?.pollOptions || [];
    const newOptions = [...currentOptions];
    newOptions[index] = value;
    updateData(`configuration.content.elements.${segmentIndex}.pollOptions`, newOptions);
  };

  const handleRemovePollOption = (segment, index) => {
    const segmentIndex = segment === 1 ? 0 : 1;
    const currentOptions = content.elements?.[segmentIndex]?.pollOptions || [];
    if (currentOptions.length > 2) {
      const newOptions = currentOptions.filter((_, i) => i !== index);
      updateData(`configuration.content.elements.${segmentIndex}.pollOptions`, newOptions);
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
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={mode === 'overlay'}
                onChange={(e) => updateData('configuration.layout.mode', e.target.checked ? 'overlay' : 'standard')}
                className="checkbox-input"
              />
              <span className="checkbox-box"></span>
              <span>Overlay Mode</span>
            </label>
          </div>

          {mode !== 'overlay' && (
            <div className="property-group">
              <label>Segment Position</label>
              <select
                className="property-select"
                value={position}
                onChange={(e) => updateData('configuration.layout.position', e.target.value)}
              >
                <option value="left-bottom">Left & Bottom</option>
                <option value="top-left">Left & Top</option>
                <option value="right-bottom">Right & Bottom</option>
                <option value="top-bottom">Top & Bottom</option>
                <option value="top-right">Top & Right</option>
              </select>
            </div>
          )}

          {mode !== 'overlay' ? (
            <>
              {/* Segment 1 Dimensions - Always show both */}
              <div className="property-group">
                <label>
                  <span>Segment 1 Width</span>
                  <span className="slider-value">{dimensions.segment1.width}px</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="range"
                    value={dimensions.segment1.width}
                    onChange={(e) => updateData('configuration.layout.dimensions.segment1.width', Number(e.target.value))}
                    min="150"
                    max="1200"
                    step="10"
                    className="slider-input"
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    value={dimensions.segment1.width}
                    onChange={(e) => updateData('configuration.layout.dimensions.segment1.width', Number(e.target.value))}
                    min="150"
                    max="1200"
                    step="10"
                    className="property-input"
                    style={{ width: '80px' }}
                  />
                </div>
              </div>

              {/* Segment 2 Dimensions */}
              <div className="property-group">
                <label>
                  <span>Segment 2 Height</span>
                  <span className="slider-value">{dimensions.segment2.height}px</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="range"
                    value={dimensions.segment2.height}
                    onChange={(e) => updateData('configuration.layout.dimensions.segment2.height', Number(e.target.value))}
                    min="100"
                    max="600"
                    step="10"
                    className="slider-input"
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    value={dimensions.segment2.height}
                    onChange={(e) => updateData('configuration.layout.dimensions.segment2.height', Number(e.target.value))}
                    min="100"
                    max="600"
                    step="10"
                    className="property-input"
                    style={{ width: '80px' }}
                  />
                </div>
              </div>

              <div className="property-group">
                <label>
                  <span>Segment 2 Horizontal Offset</span>
                  <span className="slider-value">{segment2OffsetX}px</span>
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="range"
                    value={segment2OffsetX}
                    onChange={(e) =>
                      updateData(
                        `configuration.layout.segments.${horizontalSegmentIndex}.x`,
                        Number(e.target.value)
                      )
                    }
                    min="0"
                    max="900"
                    step="5"
                    className="slider-input"
                    style={{ flex: 1 }}
                  />
                  <input
                    type="number"
                    value={segment2OffsetX}
                    onChange={(e) =>
                      updateData(
                        `configuration.layout.segments.${horizontalSegmentIndex}.x`,
                        Number(e.target.value)
                      )
                    }
                    min="0"
                    max="900"
                    step="5"
                    className="property-input"
                    style={{ width: '80px' }}
                  />
                </div>
                <span className="input-hint">
                  Move horizontal segment left / right.
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="property-group">
                <label>
                  <span>Segment 1 Width</span>
                  <span className="slider-value">{dimensions.segment1.width}px</span>
                </label>
                <input
                  type="range"
                  value={dimensions.segment1.width}
                  onChange={(e) => updateData('configuration.layout.dimensions.segment1.width', Number(e.target.value))}
                  min="150"
                  max="400"
                  step="10"
                  className="slider-input"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((dimensions.segment1.width - 150) / 250) * 100}%, #1e293b ${((dimensions.segment1.width - 150) / 250) * 100}%, #1e293b 100%)`
                  }}
                />
              </div>
              <div className="property-group">
                <label>
                  <span>Segment 1 Height</span>
                  <span className="slider-value">{dimensions.segment1.height}px</span>
                </label>
                <input
                  type="range"
                  value={dimensions.segment1.height}
                  onChange={(e) => updateData('configuration.layout.dimensions.segment1.height', Number(e.target.value))}
                  min="200"
                  max="500"
                  step="10"
                  className="slider-input"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((dimensions.segment1.height - 200) / 300) * 100}%, #1e293b ${((dimensions.segment1.height - 200) / 300) * 100}%, #1e293b 100%)`
                  }}
                />
              </div>
              <div className="property-group">
                <label>
                  <span>Segment 2 Width</span>
                  <span className="slider-value">{dimensions.segment2.width}px</span>
                </label>
                <input
                  type="range"
                  value={dimensions.segment2.width}
                  onChange={(e) => updateData('configuration.layout.dimensions.segment2.width', Number(e.target.value))}
                  min="250"
                  max="600"
                  step="10"
                  className="slider-input"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((dimensions.segment2.width - 250) / 350) * 100}%, #1e293b ${((dimensions.segment2.width - 250) / 350) * 100}%, #1e293b 100%)`
                  }}
                />
              </div>
              <div className="property-group">
                <label>
                  <span>Segment 2 Height</span>
                  <span className="slider-value">{dimensions.segment2.height}px</span>
                </label>
                <input
                  type="range"
                  value={dimensions.segment2.height}
                  onChange={(e) => updateData('configuration.layout.dimensions.segment2.height', Number(e.target.value))}
                  min="80"
                  max="300"
                  step="10"
                  className="slider-input"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((dimensions.segment2.height - 80) / 220) * 100}%, #1e293b ${((dimensions.segment2.height - 80) / 220) * 100}%, #1e293b 100%)`
                  }}
                />
              </div>

              <div className="property-group">
                <label>
                  <span>Segment 2 Horizontal Offset</span>
                  <span className="slider-value">{segment2OffsetX}px</span>
                </label>
                <input
                  type="range"
                  value={segment2OffsetX}
                  onChange={(e) =>
                    updateData(
                      `configuration.layout.segments.${horizontalSegmentIndex}.x`,
                      Number(e.target.value)
                    )
                  }
                  min="0"
                  max="900"
                  step="5"
                  className="slider-input"
                  style={{
                    background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${(segment2OffsetX / 900) * 100
                      }%, #1e293b ${(segment2OffsetX / 900) * 100}%, #1e293b 100%)`
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Segment 1 Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsSegment1Open(!isSegment1Open)}>
          <h3>Segment 1</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isSegment1Open ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isSegment1Open ? 'open' : ''}`}>
          <div className="property-group">
            <label>Content Type</label>
            <select
              className="property-select"
              value={segment1?.type || 'image'}
              onChange={(e) => updateData('configuration.content.elements.0.type', e.target.value)}
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="poll">Poll</option>
            </select>
          </div>

          {((segment1?.type || 'image') === 'image' || (segment1?.type || 'image') === 'video') && (
            <>
              <div className="property-group">
                <label>{(segment1?.type || 'image') === 'image' ? 'Image URL' : 'Video URL'}</label>
                <input
                  type="url"
                  value={segment1?.media?.url && !segment1?.media?.url.startsWith('data:') ? segment1.media.url : ''}
                  onChange={(e) => updateData('configuration.content.elements.0.media.url', e.target.value)}
                  placeholder={`Enter ${(segment1?.type || 'image') === 'image' ? 'image' : 'video'} URL`}
                  className="property-input"
                />
              </div>
              <div className="property-group">
                <label>{(segment1?.type || 'image') === 'image' ? 'Upload Image' : 'Upload Video'}</label>
                <input
                  type="file"
                  accept={(segment1?.type || 'image') === 'image' ? 'image/*' : 'video/*'}
                  onChange={(e) => handleImageUpload(1, e)}
                  className="file-input"
                  id="segment1-file"
                />
                <label htmlFor="segment1-file" className="file-input-label">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M14 10v2.667A1.333 1.333 0 0112.667 14H3.333A1.333 1.333 0 012 12.667V10M11.333 5.333L8 2m0 0L4.667 5.333M8 2v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {segment1?.media?.url ? 'Change File' : 'Choose File'}
                </label>
                {segment1?.media?.url && (
                  <div className="file-preview">
                    {(segment1?.type || 'image') === 'image' ? (
                      <img src={segment1.media.url} alt="Preview" />
                    ) : (
                      <video src={segment1.media.url} controls style={{ width: '100%', maxHeight: '200px' }} />
                    )}
                  </div>
                )}
              </div>

              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={segment1?.button?.enabled || false}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setData((prev) => {
                        const next = JSON.parse(JSON.stringify(prev || {}));
                        const elements = next?.configuration?.content?.elements;
                        if (!Array.isArray(elements) || !elements[0]) {
                          return prev;
                        }
                        if (!elements[0].button) {
                          elements[0].button = {
                            enabled,
                            label: '',
                            url: '',
                            backgroundColor: '#3b82f6',
                            position: enabled
                              ? { x: 60, y: 640, width: 140, height: 60 }
                              : undefined,
                          };
                        } else {
                          elements[0].button.enabled = enabled;
                          if (enabled && !elements[0].button.position) {
                            elements[0].button.position = { x: 60, y: 640, width: 140, height: 60 };
                          }
                        }
                        return next;
                      });
                    }}
                    className="checkbox-input"
                  />
                  <span className="checkbox-box"></span>
                  <span>Show Button</span>
                </label>
              </div>

              {segment1?.button?.enabled && (
                <>
                  <div className="property-group">
                    <label>Button Label</label>
                    <input
                      type="text"
                      value={segment1?.button?.label || ''}
                      onChange={(e) => updateData('configuration.content.elements.0.button.label', e.target.value)}
                      placeholder="Get Offer"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Button URL</label>
                    <input
                      type="url"
                      value={segment1?.button?.url || ''}
                      onChange={(e) => updateData('configuration.content.elements.0.button.url', e.target.value)}
                      placeholder="https://example.com"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Button Color</label>
                    <div className="color-picker-container">
                      <input
                        type="color"
                        value={segment1?.button?.backgroundColor || '#3b82f6'}
                        onChange={(e) => updateData('configuration.content.elements.0.button.backgroundColor', e.target.value)}
                        className="color-picker-input"
                      />
                      <span className="color-value">{segment1?.button?.backgroundColor || '#3b82f6'}</span>
                    </div>
                  </div>
                  <div className="property-group">
                    <label>Button Position</label>
                    <div className="button-position-grid">
                      <label>
                        <span>X</span>
                        <input
                          type="range"
                          min="0"
                          max={PREVIEW_BASE_WIDTH}
                          value={segment1ButtonPosition.x}
                          onChange={(e) =>
                            updateData('configuration.content.elements.0.button.position.x', Number(e.target.value))
                          }
                          className="property-input"
                        />
                        <span className="slider-value">{segment1ButtonPosition.x}</span>
                      </label>
                      <label>
                        <span>Y</span>
                        <input
                          type="range"
                          min="0"
                          max={PREVIEW_BASE_HEIGHT}
                          value={segment1ButtonPosition.y}
                          onChange={(e) =>
                            updateData('configuration.content.elements.0.button.position.y', Number(e.target.value))
                          }
                          className="property-input"
                        />
                        <span className="slider-value">{segment1ButtonPosition.y}</span>
                      </label>
                      <label>
                        <span>Width</span>
                        <input
                          type="number"
                          value={segment1ButtonPosition.width}
                          onChange={(e) =>
                            updateData('configuration.content.elements.0.button.position.width', Number(e.target.value))
                          }
                          className="property-input"
                        />
                      </label>
                      <label>
                        <span>Height</span>
                        <input
                          type="number"
                          value={segment1ButtonPosition.height}
                          onChange={(e) =>
                            updateData('configuration.content.elements.0.button.position.height', Number(e.target.value))
                          }
                          className="property-input"
                        />
                      </label>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {segment1?.type === 'poll' && (
            <>
              <div className="property-group">
                <label>Poll Question</label>
                <input
                  type="text"
                  value={segment1?.pollQuestion || ''}
                  onChange={(e) => updateData('configuration.content.elements.0.pollQuestion', e.target.value)}
                  placeholder="Enter your question"
                  className="property-input"
                />
              </div>
              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={segment1?.useBackgroundImage || !!(segment1?.pollBackgroundImage && segment1.pollBackgroundImage.trim())}
                    onChange={(e) => {
                      const useImage = e.target.checked;
                      updateData('configuration.content.elements.0.useBackgroundImage', useImage);
                      if (useImage) {
                        // Switch to image mode: clear color
                        updateData('configuration.content.elements.0.backgroundColor', '#1e293b');
                        if (!segment1?.pollBackgroundImage || !segment1.pollBackgroundImage.trim()) {
                          updateData('configuration.content.elements.0.pollBackgroundImage', '');
                        }
                      } else {
                        // Switch to color mode: clear image
                        updateData('configuration.content.elements.0.pollBackgroundImage', '');
                        if (!segment1?.backgroundColor || segment1.backgroundColor === '#1e293b') {
                          updateData('configuration.content.elements.0.backgroundColor', '#1e293b');
                        }
                      }
                    }}
                    className="checkbox-input"
                  />
                  <span className="checkbox-box"></span>
                  <span>Use Background Image</span>
                </label>
              </div>
              <div className="property-group">
                <label>Background Color</label>
                <div className="color-picker-container">
                  <input
                    type="color"
                    value={segment1?.backgroundColor || '#1e293b'}
                    onChange={(e) => {
                      updateData('configuration.content.elements.0.backgroundColor', e.target.value);
                      // Clear image and uncheck image mode when color is changed
                      if (segment1?.pollBackgroundImage) {
                        updateData('configuration.content.elements.0.pollBackgroundImage', '');
                      }
                      if (segment1?.useBackgroundImage) {
                        updateData('configuration.content.elements.0.useBackgroundImage', false);
                      }
                    }}
                    disabled={segment1?.useBackgroundImage || !!(segment1?.pollBackgroundImage && segment1.pollBackgroundImage.trim())}
                    className="color-picker-input"
                  />
                  <span className="color-value">{segment1?.backgroundColor || '#1e293b'}</span>
                </div>
                {(segment1?.useBackgroundImage || (segment1?.pollBackgroundImage && segment1.pollBackgroundImage.trim())) && (
                  <span className="input-hint" style={{ color: '#f59e0b', fontSize: '0.875rem', marginTop: '4px', display: 'block' }}>
                    Background image is active. Uncheck "Use Background Image" to use color.
                  </span>
                )}
              </div>
              <div className="property-group">
                <label>Background Image URL</label>
                <input
                  type="url"
                  value={segment1?.pollBackgroundImage || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateData('configuration.content.elements.0.pollBackgroundImage', value);
                    // Clear color when image is set
                    if (value && value.trim()) {
                      updateData('configuration.content.elements.0.backgroundColor', '#1e293b');
                      updateData('configuration.content.elements.0.useBackgroundImage', true);
                    }
                  }}
                  placeholder="https://example.com/background.png"
                  disabled={!(segment1?.useBackgroundImage || (segment1?.pollBackgroundImage && segment1.pollBackgroundImage.trim()))}
                  className="property-input"
                />
                {!(segment1?.useBackgroundImage || (segment1?.pollBackgroundImage && segment1.pollBackgroundImage.trim())) && (
                  <span className="input-hint" style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '4px', display: 'block' }}>
                    Check "Use Background Image" to enable this field.
                  </span>
                )}
              </div>
              <div className="property-group">
                <label>Poll Options</label>
                {(segment1?.pollOptions || []).map((option, index) => (
                  <div key={index} className="poll-question-group">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handlePollOptionChange(1, index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="property-input"
                    />
                    {(segment1?.pollOptions || []).length > 2 && (
                      <button
                        className="btn-remove-question"
                        onClick={() => handleRemovePollOption(1, index)}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
                <button className="btn-add-question" onClick={() => handleAddPollOption(1)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Add Option
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Segment 2 Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header" onClick={() => setIsSegment2Open(!isSegment2Open)}>
          <h3>Segment 2</h3>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            className={`accordion-icon ${isSegment2Open ? 'open' : ''}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={`accordion-content ${isSegment2Open ? 'open' : ''}`}>
          <div className="property-group">
            <label>Content Type</label>
            <select
              className="property-select"
              value={segment2?.type || 'image'}
              onChange={(e) => updateData('configuration.content.elements.1.type', e.target.value)}
            >
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="poll">Poll</option>
            </select>
          </div>

          {((segment2?.type || 'image') === 'image' || (segment2?.type || 'image') === 'video') && (
            <>
              <div className="property-group">
                <label>{(segment2?.type || 'image') === 'image' ? 'Image URL' : 'Video URL'}</label>
                <input
                  type="url"
                  value={segment2?.media?.url && !segment2?.media?.url.startsWith('data:') ? segment2.media.url : ''}
                  onChange={(e) => updateData('configuration.content.elements.1.media.url', e.target.value)}
                  placeholder={`Enter ${(segment2?.type || 'image') === 'image' ? 'image' : 'video'} URL`}
                  className="property-input"
                />
              </div>
              <div className="property-group">
                <label>{(segment2?.type || 'image') === 'image' ? 'Upload Image' : 'Upload Video'}</label>
                <input
                  type="file"
                  accept={(segment2?.type || 'image') === 'image' ? 'image/*' : 'video/*'}
                  onChange={(e) => handleImageUpload(2, e)}
                  className="file-input"
                  id="segment2-file"
                />
                <label htmlFor="segment2-file" className="file-input-label">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M14 10v2.667A1.333 1.333 0 0112.667 14H3.333A1.333 1.333 0 012 12.667V10M11.333 5.333L8 2m0 0L4.667 5.333M8 2v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {segment2?.media?.url ? 'Change File' : 'Choose File'}
                </label>
                {segment2?.media?.url && (
                  <div className="file-preview">
                    {(segment2?.type || 'image') === 'image' ? (
                      <img src={segment2.media.url} alt="Preview" />
                    ) : (
                      <video src={segment2.media.url} controls style={{ width: '100%', maxHeight: '200px' }} />
                    )}
                  </div>
                )}
              </div>

              {/* Interactive Horizontal (two creatives + nav buttons) */}
              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={!!interactiveHorizontal?.enabled}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setData((prev) => {
                        const next = JSON.parse(JSON.stringify(prev || {}));
                        next.configuration = next.configuration || {};
                        next.configuration.interactiveHorizontal = next.configuration.interactiveHorizontal || {};
                        next.configuration.interactiveHorizontal.enabled = enabled;
                        if (enabled) {
                          next.configuration.interactiveHorizontal.defaultIndex =
                            next.configuration.interactiveHorizontal.defaultIndex ?? 0;
                          next.configuration.interactiveHorizontal.navigation =
                            next.configuration.interactiveHorizontal.navigation || {
                              direction: 'ltr',
                              order: 'sequential',
                              wrap: true,
                            };
                          next.configuration.interactiveHorizontal.buttons =
                            next.configuration.interactiveHorizontal.buttons || {
                              leftId: 'segment2-nav-left',
                              rightId: 'segment2-nav-right',
                              left: { label: 'Left', position: { x: 40, y: 900, width: 140, height: 50 } },
                              right: { label: 'Right', position: { x: 200, y: 900, width: 140, height: 50 } },
                            };
                          next.configuration.interactiveHorizontal.creatives =
                            next.configuration.interactiveHorizontal.creatives || [
                              { id: 'creative_left', index: 0, direction: 'left', imageUrl: '' },
                              { id: 'creative_right', index: 1, direction: 'right', imageUrl: '' },
                            ];
                        }
                        return next;
                      });
                    }}
                    className="checkbox-input"
                  />
                  <span className="checkbox-box"></span>
                  <span>Enable Interactive Horizontal (Left/Right switch)</span>
                </label>
                <span className="input-hint">Adds two buttons after the horizontal image; server controls which creative to serve.</span>
              </div>

              {!!interactiveHorizontal?.enabled && (
                <>
                  <div className="property-group">
                    <label>Image when Left Button is clicked</label>
                    <input
                      type="url"
                      value={interactiveCreatives?.[0]?.imageUrl || ''}
                      onChange={(e) =>
                        updateData('configuration.interactiveHorizontal.creatives.0.imageUrl', e.target.value)
                      }
                      placeholder="Enter image URL served on Left click"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Image when Right Button is clicked</label>
                    <input
                      type="url"
                      value={interactiveCreatives?.[1]?.imageUrl || ''}
                      onChange={(e) =>
                        updateData('configuration.interactiveHorizontal.creatives.1.imageUrl', e.target.value)
                      }
                      placeholder="Enter image URL served on Right click"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Nav Buttons (after image)</label>
                    <div className="button-position-grid">
                      <div>
                        <div className="input-label">Left Button Label</div>
                        <input
                          type="text"
                          value={interactiveButtons?.left?.label || 'Left'}
                          onChange={(e) =>
                            updateData('configuration.interactiveHorizontal.buttons.left.label', e.target.value)
                          }
                          className="property-input"
                        />
                        <div className="input-hint">ID: {interactiveButtons?.leftId || 'segment2-nav-left'}</div>
                      </div>
                      <div>
                        <div className="input-label">Right Button Label</div>
                        <input
                          type="text"
                          value={interactiveButtons?.right?.label || 'Right'}
                          onChange={(e) =>
                            updateData('configuration.interactiveHorizontal.buttons.right.label', e.target.value)
                          }
                          className="property-input"
                        />
                        <div className="input-hint">ID: {interactiveButtons?.rightId || 'segment2-nav-right'}</div>
                      </div>
                    </div>
                  </div>
                  <div className="property-group">
                    <label>Left Button Position</label>
                    <div className="button-position-grid">
                      {['x', 'y', 'width', 'height'].map((key) => (
                        <label key={key}>
                          <span>{key.toUpperCase()}</span>
                          <input
                            type="number"
                            value={interactiveButtons?.left?.position?.[key] ?? (key === 'width' ? 140 : key === 'height' ? 50 : 40)}
                            onChange={(e) =>
                              updateData(
                                `configuration.interactiveHorizontal.buttons.left.position.${key}`,
                                Number(e.target.value)
                              )
                            }
                            className="property-input"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="property-group">
                    <label>Right Button Position</label>
                    <div className="button-position-grid">
                      {['x', 'y', 'width', 'height'].map((key) => (
                        <label key={key}>
                          <span>{key.toUpperCase()}</span>
                          <input
                            type="number"
                            value={
                              interactiveButtons?.right?.position?.[key] ??
                              (key === 'width' ? 140 : key === 'height' ? 50 : key === 'x' ? 200 : 900)
                            }
                            onChange={(e) =>
                              updateData(
                                `configuration.interactiveHorizontal.buttons.right.position.${key}`,
                                Number(e.target.value)
                              )
                            }
                            className="property-input"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="property-group">
                    <label>Fallback Image URL (optional)</label>
                    <input
                      type="url"
                      value={interactiveHorizontal?.fallbackImageUrl || ''}
                      onChange={(e) =>
                        updateData('configuration.interactiveHorizontal.fallbackImageUrl', e.target.value)
                      }
                      placeholder="Used if server navigation fails"
                      className="property-input"
                    />
                  </div>
                </>
              )}

              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={segment2?.button?.enabled || false}
                    onChange={(e) => {
                      const enabled = e.target.checked;
                      setData((prev) => {
                        const next = JSON.parse(JSON.stringify(prev || {}));
                        const elements = next?.configuration?.content?.elements;
                        if (!Array.isArray(elements) || !elements[1]) {
                          return prev;
                        }
                        if (!elements[1].button) {
                          elements[1].button = {
                            enabled,
                            label: '',
                            url: '',
                            backgroundColor: '#3b82f6',
                            position: enabled
                              ? { x: 520, y: 780, width: 140, height: 50 }
                              : undefined,
                          };
                        } else {
                          elements[1].button.enabled = enabled;
                          if (enabled && !elements[1].button.position) {
                            elements[1].button.position = { x: 520, y: 780, width: 140, height: 50 };
                          }
                        }
                        return next;
                      });
                    }}
                    className="checkbox-input"
                  />
                  <span className="checkbox-box"></span>
                  <span>Show Button</span>
                </label>
              </div>

              {segment2?.button?.enabled && (
                <>
                  <div className="property-group">
                    <label>Button Label</label>
                    <input
                      type="text"
                      value={segment2?.button?.label || ''}
                      onChange={(e) => updateData('configuration.content.elements.1.button.label', e.target.value)}
                      placeholder="Learn More"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Button URL</label>
                    <input
                      type="url"
                      value={segment2?.button?.url || ''}
                      onChange={(e) => updateData('configuration.content.elements.1.button.url', e.target.value)}
                      placeholder="https://example.com"
                      className="property-input"
                    />
                  </div>
                  <div className="property-group">
                    <label>Button Color</label>
                    <div className="color-picker-container">
                      <input
                        type="color"
                        value={segment2?.button?.backgroundColor || '#3b82f6'}
                        onChange={(e) => updateData('configuration.content.elements.1.button.backgroundColor', e.target.value)}
                        className="color-picker-input"
                      />
                      <span className="color-value">{segment2?.button?.backgroundColor || '#3b82f6'}</span>
                    </div>
                  </div>
                  <div className="property-group">
                    <label>Button Position</label>
                    <div className="button-position-grid">
                      <label>
                        <span>X</span>
                        <input
                          type="range"
                          min="0"
                          max={PREVIEW_BASE_WIDTH}
                          value={segment2ButtonPosition.x}
                          onChange={(e) =>
                            updateData('configuration.content.elements.1.button.position.x', Number(e.target.value))
                          }
                          className="property-input"
                        />
                        <span className="slider-value">{segment2ButtonPosition.x}</span>
                      </label>
                      <label>
                        <span>Y</span>
                        <input
                          type="range"
                          min="0"
                          max={PREVIEW_BASE_HEIGHT}
                          value={segment2ButtonPosition.y}
                          onChange={(e) =>
                            updateData('configuration.content.elements.1.button.position.y', Number(e.target.value))
                          }
                          className="property-input"
                        />
                        <span className="slider-value">{segment2ButtonPosition.y}</span>
                      </label>
                      <label>
                        <span>Width</span>
                        <input
                          type="number"
                          value={segment2ButtonPosition.width}
                          onChange={(e) =>
                            updateData('configuration.content.elements.1.button.position.width', Number(e.target.value))
                          }
                          className="property-input"
                        />
                      </label>
                      <label>
                        <span>Height</span>
                        <input
                          type="number"
                          value={segment2ButtonPosition.height}
                          onChange={(e) =>
                            updateData('configuration.content.elements.1.button.position.height', Number(e.target.value))
                          }
                          className="property-input"
                        />
                      </label>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {segment2?.type === 'poll' && (
            <>
              <div className="property-group">
                <label>Poll Question</label>
                <input
                  type="text"
                  value={segment2?.pollQuestion || ''}
                  onChange={(e) => updateData('configuration.content.elements.1.pollQuestion', e.target.value)}
                  placeholder="Enter your question"
                  className="property-input"
                />
              </div>
              <div className="property-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={segment2?.useBackgroundImage || !!(segment2?.pollBackgroundImage && segment2.pollBackgroundImage.trim())}
                    onChange={(e) => {
                      const useImage = e.target.checked;
                      updateData('configuration.content.elements.1.useBackgroundImage', useImage);
                      if (useImage) {
                        // Switch to image mode: clear color
                        updateData('configuration.content.elements.1.backgroundColor', '#1e293b');
                        if (!segment2?.pollBackgroundImage || !segment2.pollBackgroundImage.trim()) {
                          updateData('configuration.content.elements.1.pollBackgroundImage', '');
                        }
                      } else {
                        // Switch to color mode: clear image
                        updateData('configuration.content.elements.1.pollBackgroundImage', '');
                        if (!segment2?.backgroundColor || segment2.backgroundColor === '#1e293b') {
                          updateData('configuration.content.elements.1.backgroundColor', '#1e293b');
                        }
                      }
                    }}
                    className="checkbox-input"
                  />
                  <span className="checkbox-box"></span>
                  <span>Use Background Image</span>
                </label>
              </div>
              <div className="property-group">
                <label>Background Color</label>
                <div className="color-picker-container">
                  <input
                    type="color"
                    value={segment2?.backgroundColor || '#1e293b'}
                    onChange={(e) => {
                      updateData('configuration.content.elements.1.backgroundColor', e.target.value);
                      // Clear image and uncheck image mode when color is changed
                      if (segment2?.pollBackgroundImage) {
                        updateData('configuration.content.elements.1.pollBackgroundImage', '');
                      }
                      if (segment2?.useBackgroundImage) {
                        updateData('configuration.content.elements.1.useBackgroundImage', false);
                      }
                    }}
                    disabled={segment2?.useBackgroundImage || !!(segment2?.pollBackgroundImage && segment2.pollBackgroundImage.trim())}
                    className="color-picker-input"
                  />
                  <span className="color-value">{segment2?.backgroundColor || '#1e293b'}</span>
                </div>
                {(segment2?.useBackgroundImage || (segment2?.pollBackgroundImage && segment2.pollBackgroundImage.trim())) && (
                  <span className="input-hint" style={{ color: '#f59e0b', fontSize: '0.875rem', marginTop: '4px', display: 'block' }}>
                    Background image is active. Uncheck "Use Background Image" to use color.
                  </span>
                )}
              </div>
              <div className="property-group">
                <label>Background Image URL</label>
                <input
                  type="url"
                  value={segment2?.pollBackgroundImage || ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateData('configuration.content.elements.1.pollBackgroundImage', value);
                    // Clear color when image is set
                    if (value && value.trim()) {
                      updateData('configuration.content.elements.1.backgroundColor', '#1e293b');
                      updateData('configuration.content.elements.1.useBackgroundImage', true);
                    }
                  }}
                  placeholder="https://example.com/background.png"
                  disabled={!(segment2?.useBackgroundImage || (segment2?.pollBackgroundImage && segment2.pollBackgroundImage.trim()))}
                  className="property-input"
                />
                {!(segment2?.useBackgroundImage || (segment2?.pollBackgroundImage && segment2.pollBackgroundImage.trim())) && (
                  <span className="input-hint" style={{ color: '#64748b', fontSize: '0.875rem', marginTop: '4px', display: 'block' }}>
                    Check "Use Background Image" to enable this field.
                  </span>
                )}
              </div>
              <div className="property-group">
                <label>Poll Options</label>
                {(segment2?.pollOptions || []).map((option, index) => (
                  <div key={index} className="poll-question-group">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handlePollOptionChange(2, index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="property-input"
                    />
                    {(segment2?.pollOptions || []).length > 2 && (
                      <button
                        className="btn-remove-question"
                        onClick={() => handleRemovePollOption(2, index)}
                      >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
                <button className="btn-add-question" onClick={() => handleAddPollOption(2)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Add Option
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* VAST Configuration */}
      <div className="sidebar-section accordion-section">
        <div className="accordion-header">
          <h3>VAST Configuration</h3>
        </div>
        <div className="accordion-content open">
          <div className="property-group">
            <label>Display Start Offset</label>
            <input
              type="text"
              value={data?.configuration?.vast?.display?.startOffset || '00:00:03'}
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
            <span className="input-hint">Format: HH:MM:SS (e.g., 00:00:03)</span>
          </div>
          <div className="property-group">
            <label>Display End Offset</label>
            <input
              type="text"
              value={data?.configuration?.vast?.display?.endOffset || '00:00:13'}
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
            <span className="input-hint">Format: HH:MM:SS (e.g., 00:00:13)</span>
          </div>
          <div className="property-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                className="checkbox-input"
                checked={showBannersOnPause}
                onChange={(e) =>
                  updateData(
                    'configuration.behavior.showBannersOnPause',
                    e.target.checked
                  )
                }
              />
              <span className="checkbox-box"></span>
              <span>Show banner on every pause</span>
            </label>
            <span className="input-hint">
              When enabled, the L-banner appears whenever the viewer pauses the video.
            </span>
          </div>
        </div>
      </div>
    </>
  );

  const canvasPreview = (
    <div
      ref={previewRef}
      className={`l-banner-preview ${mode === 'overlay' ? 'overlay-mode' : ''} ${mode !== 'overlay' ? `position-${position}` : ''}`}
      style={mode !== 'overlay' ? {
        gridTemplateColumns: position === 'left-bottom'
          ? `${dimensions.segment1.width}px 1fr`
          : position === 'right-bottom'
            ? `1fr ${dimensions.segment1.width}px`
            : position === 'top-left'
              ? `${dimensions.segment1.width}px 1fr`
              : position === 'top-right'
                ? `1fr ${dimensions.segment2.width}px`
                : '1fr',
        gridTemplateRows: position === 'top-bottom'
          ? `${dimensions.segment1.height}px 1fr ${dimensions.segment2.height}px`
          : position === 'top-left'
            ? `${dimensions.segment2.height}px 1fr`
            : position === 'top-right'
              ? `${dimensions.segment1.height}px 1fr`
              : `1fr ${dimensions.segment2.height}px`
      } : {}}
    >
      {/* Video background */}
      <div className="video-background">
        {mainVideoUrl ? (
          <video
            src={mainVideoUrl}
            controls
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              maxHeight: '100%'
            }}
          />
        ) : (
          <>
            <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
              <rect x="10" y="20" width="60" height="40" rx="4" stroke="currentColor" strokeWidth="2" />
              <path d="M35 35l15 10-15 10V35z" fill="currentColor" />
            </svg>
            <p>Main Video Content</p>
          </>
        )}
      </div>

      {/* Segment 1 */}
      <div
        className="l-banner-segment segment-1"
        style={mode === 'overlay' ? {
          width: `${dimensions.segment1.width}px`,
          height: `${dimensions.segment1.height}px`
        } : {
          width: `${dimensions.segment1.width}px`,
          minWidth: `${dimensions.segment1.width}px`,
          maxWidth: `${dimensions.segment1.width}px`
        }}
      >
        <div className="segment-label">Segment 1</div>
        {((segment1?.type || 'image') === 'image' && segment1?.media?.url) ? (
          <div className="segment-content">
            <img src={segment1.media.url} alt="Segment 1" />
          </div>
        ) : ((segment1?.type || 'image') === 'video' && segment1?.media?.url) ? (
          <div className="segment-content">
            <img src={segment1.media.url} alt="Video thumbnail" />
            <div className="video-play-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="rgba(0,0,0,0.6)" />
                <path d="M16 13l12 7-12 7V13z" fill="white" />
              </svg>
            </div>
          </div>
        ) : (segment1?.type || 'image') === 'poll' ? (
          <div
            className="segment-content poll-content"
            style={{
              backgroundColor: segment1?.backgroundColor || '#1e293b',
              backgroundImage: segment1?.pollBackgroundImage
                ? `url(${segment1.pollBackgroundImage})`
                : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transform: `translate(${segment1PollPosition.x * previewScale.x}px, ${segment1PollPosition.y * previewScale.y}px)`,
            }}
          >
            <div className="poll-header">📊 Poll</div>
            {segment1?.pollQuestion?.trim() ? (
              <>
                <div className="poll-question-text">{segment1.pollQuestion}</div>
                <div className="poll-questions">
                  {(segment1?.pollOptions || []).filter(opt => opt.trim()).map((option, index) => (
                    <div key={index} className="poll-option">
                      <div className="poll-radio"></div>
                      <span>{option}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="poll-empty">Add poll question and options in properties</div>
            )}
          </div>
        ) : (
          <div className="segment-placeholder">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="8" y="8" width="32" height="32" rx="2" stroke="currentColor" strokeWidth="2" />
              <path d="M8 16h32M16 8v32" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p>Upload {segment1?.type || 'content'}</p>
          </div>
        )}
      </div>

      {/* Segment 2 */}
      <div
        className="l-banner-segment segment-2"
        style={mode === 'overlay' ? {
          width: `${dimensions.segment2.width}px`,
          height: `${dimensions.segment2.height}px`
        } : {
          height: `${dimensions.segment2.height}px`,
          minHeight: `${dimensions.segment2.height}px`,
          maxHeight: `${dimensions.segment2.height}px`
        }}
      >
        <div className="segment-label">Segment 2</div>
        {((segment2?.type || 'image') === 'image' && segment2MediaUrl) ? (
          <div className="segment-content">
            <img src={segment2MediaUrl} alt="Segment 2" />
          </div>
        ) : ((segment2?.type || 'image') === 'video' && segment2MediaUrl) ? (
          <div className="segment-content">
            <img src={segment2MediaUrl} alt="Video thumbnail" />
            <div className="video-play-icon">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="rgba(0,0,0,0.6)" />
                <path d="M16 13l12 7-12 7V13z" fill="white" />
              </svg>
            </div>
          </div>
        ) : (segment2?.type || 'image') === 'poll' ? (
          <div
            className="segment-content poll-content"
            style={{
              backgroundColor: segment2?.backgroundColor || '#1e293b',
              backgroundImage: segment2?.pollBackgroundImage
                ? `url(${segment2.pollBackgroundImage})`
                : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              transform: `translate(${segment2PollPosition.x * previewScale.x}px, ${segment2PollPosition.y * previewScale.y}px)`,
            }}
          >
            <div className="poll-header">📊 Poll</div>
            {segment2?.pollQuestion?.trim() ? (
              <>
                <div className="poll-question-text">{segment2.pollQuestion}</div>
                <div className="poll-questions">
                  {(segment2?.pollOptions || []).filter(opt => opt.trim()).map((option, index) => (
                    <div key={index} className="poll-option">
                      <div className="poll-radio"></div>
                      <span>{option}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="poll-empty">Add poll question and options in properties</div>
            )}
          </div>
        ) : (
          <div className="segment-placeholder">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <rect x="8" y="8" width="32" height="32" rx="2" stroke="currentColor" strokeWidth="2" />
              <path d="M8 16h32M16 8v32" stroke="currentColor" strokeWidth="2" />
            </svg>
            <p>Upload {segment2?.type || 'content'}</p>
          </div>
        )}
        {segment2?.variants?.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'center' }}>
            {segment2.variants.map((v, idx) => (
              <button
                key={v.id || idx}
                className="cta-button"
                style={{
                  background: segment2VariantPreview === v.id ? '#0ea5e9' : '#334155',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #0ea5e9',
                  color: '#fff',
                  cursor: 'pointer'
                }}
                onClick={(e) => {
                  e.preventDefault();
                  setSegment2VariantPreview(v.id);
                  updateData('configuration.content.elements.1.defaultVariant', v.id);
                }}
              >
                {v.label || `Variant ${idx + 1}`}
              </button>
            ))}
          </div>
        )}
      </div>
      {/* Button overlay layer */}
      <div className="button-layer">
        {stageButtons.map((btn) => (
          <button
            key={btn.id}
            className="cta-button"
            style={{
              background: btn.color,
              ...computeStageButtonStyle(btn.position),
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );

  // Return based on section prop
  if (section === 'properties') {
    return propertiesPanel;
  }
  return canvasPreview;
}

export default LBannerEditor;
